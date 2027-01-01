import type { AuthUser } from '../types/auth';
import { DEMO_USER_ID } from '../constants/demo';
import { brl } from '../utils/format';

/** Plano da conta. Toda conta nova começa no grátis; o pagamento do Premium ainda não existe no protótipo. */
export type PlanId = 'free' | 'premium';

/** Preço do Premium por mês, em reais. */
export const PREMIUM_MONTHLY = 23.9;

/** "R$ 23,90" / "R$ 23.90": o preço no formato do idioma escolhido. */
export const premiumPrice = () => brl(PREMIUM_MONTHLY);

/* Regras do plano grátis */
export const FREE_SUBSCRIPTIONS = 3;
export const FREE_CATEGORY_LIMITS = 3;
/** Categorias que a pessoa pode criar (a mesma regra do servidor em backend/src/utils/planLimits.ts). */
export const FREE_CUSTOM_CATEGORIES = 3;
/** Metas em andamento ao mesmo tempo (as concluídas não contam). */
export const FREE_GOALS = 3;
/** Cota mensal da IA (a mesma regra do servidor em backend/src/routes/ai.ts). */
export const FREE_AI_CHATS = 10;
export const FREE_AI_PLANS = 1;

/** Meses no gráfico de evolução do saldo do Dashboard: 3 no grátis, o ano todo (12) no Premium. */
export const CHART_MONTHS: Record<PlanId, number> = { free: 3, premium: 12 };

/**
 * Plano da pessoa logada. A conta de teste (demo) é Premium para a apresentação mostrar o gráfico do ano;
 * as outras são grátis até o pagamento existir.
 */
export const userPlan = (user: AuthUser | null | undefined): PlanId =>
  user?.plan ?? (user?.id === DEMO_USER_ID ? 'premium' : 'free');
