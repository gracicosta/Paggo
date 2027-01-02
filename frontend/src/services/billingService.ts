import { ApiError, ApiUnavailableError, apiRequest, readAuthToken } from './apiClient';

/**
 * Assinatura do Premium (#23).
 *
 * Combinado na issue #23: o servidor devolve o endereço da página de pagamento do provedor
 * (`POST /billing/checkout` → `{ url }`) e o app só abre essa página. Assim o Paggo não toca em
 * dados de cartão, e o app não depende de qual provedor for escolhido (hoje, Mercado Pago).
 */

/** O endereço da página de pagamento, ou por que não deu para abrir. */
export type CheckoutResult = { url: string } | { error: 'soon' | 'failed' };

/**
 * Pede a página de pagamento.
 * - `soon`: o pagamento ainda não está ligado neste ambiente (sem a rota ou sem o provedor configurado).
 * - `failed`: o servidor ou a conexão falhou agora; dá para tentar de novo.
 */
export async function startPremiumCheckout(): Promise<CheckoutResult> {
  if (!readAuthToken()) return { error: 'soon' };
  try {
    const res = await apiRequest<{ url?: unknown }>('/billing/checkout', { method: 'POST' });
    // Só aceita endereço https: nada de "javascript:" ou de página sem cadeado
    return typeof res.url === 'string' && /^https:\/\//i.test(res.url) ? { url: res.url } : { error: 'failed' };
  } catch (err) {
    // 404 = servidor sem a rota; 503 'not_configured' = o provedor de pagamento ainda não foi ligado
    if (err instanceof ApiError && err.status === 404) return { error: 'soon' };
    if (err instanceof ApiUnavailableError && err.code === 'not_configured') return { error: 'soon' };
    return { error: 'failed' };
  }
}

/**
 * Para a renovação do Premium. A pessoa continua Premium até o fim do mês já pago.
 * Devolve o último dia do Premium (ISO), quando o servidor informa. Dá erro se não conseguir.
 */
export async function cancelPremiumSubscription(): Promise<string | null> {
  const res = await apiRequest<{ ok?: boolean; renewsAt?: string | null }>('/billing/cancel', { method: 'POST' });
  return typeof res.renewsAt === 'string' ? res.renewsAt : null;
}
