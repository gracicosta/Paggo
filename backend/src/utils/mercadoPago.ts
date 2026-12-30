import { createHmac, timingSafeEqual } from 'node:crypto';
import type { Request } from 'express';
import { env } from '../config/env.js';

/**
 * Assinatura do Premium via Mercado Pago ("Assinaturas" / preapproval):
 * o app abre o `init_point` (página de pagamento do MP), o MP cobra todo mês
 * e avisa pelo webhook. O Paggo nunca toca em dados de cartão.
 *
 * Envs (lidas ao vivo, como o mock do Google, para os testes alternarem):
 * - MP_ACCESS_TOKEN   — token de acesso (produção ou teste). Sem ele, billing desliga.
 * - MP_WEBHOOK_SECRET — segredo do webhook; se definido, a assinatura é conferida.
 * - MP_API_URL        — base da API (testes apontam para um stub local).
 * - API_PUBLIC_URL    — URL pública da API, base do notification_url do webhook.
 */
const mpApi = () => (process.env.MP_API_URL ?? 'https://api.mercadopago.com').replace(/\/$/, '');
const accessToken = () => (process.env.MP_ACCESS_TOKEN ?? '').trim();

export const mpConfigured = () => Boolean(accessToken());

/** Valor da mensalidade — o mesmo PREMIUM_MONTHLY do app (frontend/src/data/plans.ts). */
export const PREMIUM_MONTHLY = 23.9;

/** Assinatura (preapproval) no formato da API do Mercado Pago. */
export interface MpPreapproval {
  id: string;
  status: 'pending' | 'authorized' | 'paused' | 'cancelled' | string;
  init_point?: string;
  next_payment_date?: string;
  external_reference?: string;
}

async function mpFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${mpApi()}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken()}`,
      'Content-Type': 'application/json',
      ...(init.headers ?? {}),
    },
  });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Mercado Pago ${res.status}: ${body.slice(0, 200)}`);
  }
  return (await res.json()) as T;
}

/** Cria a assinatura mensal e devolve a página de pagamento (init_point). */
export function createPreapproval(input: {
  userId: string;
  email: string;
  notificationUrl?: string;
}): Promise<MpPreapproval> {
  return mpFetch<MpPreapproval>('/preapproval', {
    method: 'POST',
    body: JSON.stringify({
      reason: `Paggo Premium — R$ ${PREMIUM_MONTHLY.toFixed(2)}/mês`,
      external_reference: input.userId,
      payer_email: input.email,
      auto_recurring: {
        frequency: 1,
        frequency_type: 'months',
        transaction_amount: PREMIUM_MONTHLY,
        currency_id: 'BRL',
      },
      // O app é SPA com rotas por hash: a volta do pagamento é uma âncora na home.
      back_url: `${env.appUrl}/#premium-ok`,
      status: 'pending',
      ...(input.notificationUrl ? { notification_url: input.notificationUrl } : {}),
    }),
  });
}

export const getPreapproval = (id: string) => mpFetch<MpPreapproval>(`/preapproval/${id}`);

/** Para de cobrar; quem já pagou continua Premium até o fim do período (Termos). */
export const cancelPreapproval = (id: string) =>
  mpFetch<MpPreapproval>(`/preapproval/${id}`, { method: 'PUT', body: JSON.stringify({ status: 'cancelled' }) });

/**
 * Confere a assinatura do webhook do Mercado Pago (header `x-signature`).
 * Segue a doc: manifesto "id:{data.id};request-id:{x-request-id};ts:{ts};"
 * com HMAC-SHA256 usando o segredo do painel. Sem MP_WEBHOOK_SECRET não
 * dá para conferir — devolve true (dev local; produção deve configurar).
 */
export function verifyWebhookSignature(req: Request, dataId: string): boolean {
  const secret = (process.env.MP_WEBHOOK_SECRET ?? '').trim();
  if (!secret) return true;
  const header = String(req.headers['x-signature'] ?? '');
  const ts = /(?:^|,)ts=([^,]+)/.exec(header)?.[1];
  const v1 = /(?:^|,)v1=([^,]+)/.exec(header)?.[1];
  const requestId = String(req.headers['x-request-id'] ?? '');
  if (!ts || !v1 || !requestId || !dataId) return false;
  const manifest = `id:${dataId};request-id:${requestId};ts:${ts};`;
  const expected = createHmac('sha256', secret).update(manifest).digest('hex');
  const a = Buffer.from(expected);
  const b = Buffer.from(v1);
  return a.length === b.length && timingSafeEqual(a, b);
}
