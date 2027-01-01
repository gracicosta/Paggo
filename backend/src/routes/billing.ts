import { Router } from 'express';
import { requireAuth, userIdOf, type AuthenticatedRequest } from '../middleware/auth.js';
import type { UserStore } from '../repositories/userRepository.js';
import { env } from '../config/env.js';
import { msg } from '../utils/i18n.js';
import {
  cancelPreapproval,
  createPreapproval,
  getPreapproval,
  mpConfigured,
  verifyWebhookSignature,
} from '../utils/mercadoPago.js';

/**
 * Assinatura do Premium (issue #23). O app chama POST /billing/checkout, abre a
 * página de pagamento do Mercado Pago e nunca vê dados de cartão. O webhook do MP
 * é quem liga o Premium; /billing/cancel para de renovar (vale até o fim do mês pago).
 */
export function createBillingRouter(users: UserStore): Router {
  const router = Router();

  /** POST /billing/checkout → { url } — endereço https da página de pagamento. */
  router.post('/billing/checkout', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const userId = userIdOf(req);
      if (!userId) { res.status(401).json({ error: msg(res, 'common.invalidSession') }); return; }
      if (!mpConfigured()) {
        res.status(503).json({ error: msg(res, 'billing.unavailable'), code: 'not_configured' });
        return;
      }
      const user = await users.findById(userId);
      if (!user) { res.status(404).json({ error: msg(res, 'common.userNotFound') }); return; }
      if (user.plan === 'premium' && user.premiumAutoRenew) {
        res.status(409).json({ error: msg(res, 'billing.alreadyActive') });
        return;
      }
      // Checkout clicado 2x: reaproveita a assinatura pendente em vez de criar outra
      // (duas autorizações cobrariam em dobro).
      if (user.mpPreapprovalId) {
        const existing = await getPreapproval(user.mpPreapprovalId).catch(() => null);
        if (existing?.status === 'pending' && existing.init_point) {
          res.json({ url: existing.init_point });
          return;
        }
      }
      const apiPublic = (process.env.API_PUBLIC_URL ?? '').trim().replace(/\/$/, '');
      const preapproval = await createPreapproval({
        userId: user.id,
        email: user.email,
        notificationUrl: apiPublic ? `${apiPublic}/api/billing/webhook` : undefined,
      }).catch((err) => {
        console.error('[paggo-backend] mercado pago checkout:', err);
        return null;
      });
      if (!preapproval?.init_point) {
        res.status(502).json({ error: msg(res, 'billing.checkoutFailed') });
        return;
      }
      await users.saveBilling(user.id, { mpPreapprovalId: preapproval.id });
      res.json({ url: preapproval.init_point });
    } catch (err) { next(err); }
  });

  /** POST /billing/cancel — para a renovação; Premium segue até o fim do período pago. */
  router.post('/billing/cancel', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const userId = userIdOf(req);
      if (!userId) { res.status(401).json({ error: msg(res, 'common.invalidSession') }); return; }
      const user = await users.findById(userId);
      if (!user) { res.status(404).json({ error: msg(res, 'common.userNotFound') }); return; }
      if (user.plan !== 'premium' || !user.mpPreapprovalId) {
        res.status(400).json({ error: msg(res, 'billing.nothingToCancel'), code: 'no_subscription' });
        return;
      }
      if (!user.premiumAutoRenew) {
        res.json({ ok: true, renewsAt: user.premiumRenewsAt ?? null });
        return;
      }
      const cancelled = await cancelPreapproval(user.mpPreapprovalId).catch((err) => {
        console.error('[paggo-backend] mercado pago cancel:', err);
        return null;
      });
      if (!cancelled) {
        res.status(502).json({ error: msg(res, 'billing.cancelFailed') });
        return;
      }
      const renewsAt = cancelled.next_payment_date ?? user.premiumRenewsAt ?? null;
      await users.saveBilling(user.id, { premiumAutoRenew: false });
      res.json({ ok: true, renewsAt });
    } catch (err) { next(err); }
  });

  /**
   * POST /billing/webhook — avisos do Mercado Pago. Público (quem chama é o MP);
   * a assinatura x-signature é conferida quando MP_WEBHOOK_SECRET está definido.
   * Sempre responde 200 para eventos válidos — o MP repete o envio em caso de erro.
   */
  router.post('/billing/webhook', async (req, res, next) => {
    try {
      // O MP manda o id do recurso na query (data.id) e/ou no corpo (data.id).
      const dataId = String(
        req.query['data.id'] ?? req.query.id ?? (req.body as { data?: { id?: unknown } })?.data?.id ?? '',
      );
      if (!verifyWebhookSignature(req, dataId)) {
        res.status(401).json({ error: 'invalid signature' });
        return;
      }
      if (!dataId) { res.status(200).json({ ok: true, ignored: 'sem data.id' }); return; }
      // Só assinaturas (preapproval) mudam o plano; outros eventos são ignorados.
      const type = String(req.query.type ?? (req.body as { type?: unknown })?.type ?? '');
      if (type && type !== 'subscription_preapproval' && type !== 'preapproval') {
        res.status(200).json({ ok: true, ignored: type });
        return;
      }
      const preapproval = await getPreapproval(dataId).catch(() => null);
      if (!preapproval) { res.status(200).json({ ok: true, ignored: 'não é assinatura' }); return; }
      const user = await users.findById(String(preapproval.external_reference ?? ''));
      if (!user) { res.status(200).json({ ok: true, ignored: 'usuário não encontrado' }); return; }
      if (preapproval.status === 'authorized') {
        await users.saveBilling(user.id, {
          plan: 'premium',
          premiumAutoRenew: true,
          premiumRenewsAt: preapproval.next_payment_date ? new Date(preapproval.next_payment_date) : null,
          mpPreapprovalId: preapproval.id,
        });
      } else if (preapproval.status === 'cancelled' || preapproval.status === 'paused') {
        // Cancelada/pausada: renova até o fim do período pago, depois /auth/me expira.
        await users.saveBilling(user.id, { premiumAutoRenew: false });
      }
      res.status(200).json({ ok: true });
    } catch (err) { next(err); }
  });

  return router;
}
