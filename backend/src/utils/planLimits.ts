import type { UserFinancialProfile } from '../types/domain.js';
import { msgOf, type Lang } from './i18n.js';

/**
 * Regras do plano grátis (as mesmas do app em frontend/src/data/plans.ts).
 * O app avisa antes; o servidor garante, porque o app pode ser burlado (DevTools, chamada direta à API).
 */
export const FREE_CATEGORY_LIMITS = 3;
export const FREE_SUBSCRIPTIONS = 3;
export const FREE_ACTIVE_GOALS = 3;
export const FREE_CUSTOM_CATEGORIES = 3;

type ProfileCounts = Pick<UserFinancialProfile, 'categoryBudgets' | 'subscriptions' | 'piggyBanks'>;

const countLimits = (p: ProfileCounts) => p.categoryBudgets.filter((b) => b.limit > 0).length;
const countActiveGoals = (p: ProfileCounts) =>
  p.piggyBanks.filter((g) => !(g.goalAmount > 0 && g.savedAmount >= g.goalAmount)).length;

/**
 * Confere se o perfil novo passa do plano grátis.
 * Quem já tinha mais itens antes da regra (ou veio do Premium) não é travado:
 * o teto é o maior entre a regra e o que a pessoa já tinha salvo. Só não dá para AUMENTAR além disso.
 *
 * @returns a mensagem de erro, ou null se pode salvar.
 */
export function freePlanViolation(current: ProfileCounts, next: ProfileCounts, lang: Lang = 'pt'): string | null {
  if (countLimits(next) > Math.max(FREE_CATEGORY_LIMITS, countLimits(current))) {
    return msgOf(lang, 'plan.categories', { n: FREE_CATEGORY_LIMITS });
  }
  if (next.subscriptions.length > Math.max(FREE_SUBSCRIPTIONS, current.subscriptions.length)) {
    return msgOf(lang, 'plan.subscriptions', { n: FREE_SUBSCRIPTIONS });
  }
  if (countActiveGoals(next) > Math.max(FREE_ACTIVE_GOALS, countActiveGoals(current))) {
    return msgOf(lang, 'plan.goals', { n: FREE_ACTIVE_GOALS });
  }
  return null;
}
