import { apiRequest, readAuthToken } from './apiClient';

/**
 * Assinatura do Premium (#23).
 *
 * Combinado na issue #23: o servidor devolve o endereço da página de pagamento do provedor
 * (`POST /billing/checkout` → `{ url }`) e o app só abre essa página. Assim o Paggo não toca em
 * dados de cartão, e o app não depende de qual provedor for escolhido.
 *
 * Enquanto a rota não existir (ou sem conexão), devolve null e a tela avisa que o pagamento chega em breve.
 */
export async function startPremiumCheckout(): Promise<string | null> {
  if (!readAuthToken()) return null;
  try {
    const res = await apiRequest<{ url?: unknown }>('/billing/checkout', { method: 'POST' });
    // Só aceita endereço https: nada de "javascript:" ou de página sem cadeado
    return typeof res.url === 'string' && /^https:\/\//i.test(res.url) ? res.url : null;
  } catch {
    return null;
  }
}
