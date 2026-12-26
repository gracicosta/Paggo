import { categoryById, categoryIndex } from '../../data/transactionCategories';
import { seriesColor } from '../../utils/palette';
import type { PaletteId } from '../../types/prefs';
import { addDays, dayMonth, toIsoDate, weekdays } from '../../utils/dates';
import { tr } from '../../i18n';
import { datesMsg } from '../../i18n/messages/dates';
import type { Transaction } from '../../types/transactions';
import type { CategoryBudgetItem, FixedBillItem } from '../../types/auth';
import { buildLimitRows, type LimitRowData } from './limitUtils';
import { txMsg } from '../../i18n/messages/transactions';
import { goalsMsg } from '../../i18n/messages/goals';

/** Cor da categoria: a própria na paleta padrão, ou a da paleta de daltonismo escolhida. */
export const catColor = (id: string, palette: PaletteId, dark: boolean) =>
  seriesColor(palette, dark, categoryIndex(id), categoryById(id).color);

/** "Hoje · 27 de novembro", "Ontem · 26 de novembro", "Terça · 25 de novembro" */
export function dayLabel(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  const today = new Date();
  const rest = dayMonth(d, m - 1);
  if (iso === toIsoDate(today)) return `${tr(datesMsg.today)} · ${rest}`;
  if (iso === toIsoDate(addDays(today, -1))) return `${tr(datesMsg.yesterday)} · ${rest}`;
  return `${weekdays()[date.getDay()]} · ${rest}`;
}

/**
 * Nome da transação na tela. As do cofrinho ficam salvas como "Cofrinho: Viagem" (o servidor
 * depende desse começo para somar as metas); em inglês só o que aparece muda.
 */
export function txDescription(description: string) {
  const withdraw = 'Resgate do cofrinho: ';
  const deposit = 'Cofrinho: ';
  if (description.startsWith(withdraw)) return tr(goalsMsg.piggyWithdraw, { name: description.slice(withdraw.length) });
  if (description.startsWith(deposit)) return tr(goalsMsg.piggyDeposit, { name: description.slice(deposit.length) });
  return description;
}

export const signed = (t: Transaction) => (t.kind === 'receita' ? t.amount : -t.amount);

/** Agrupa por dia, do mais recente para o mais antigo. */
export function groupByDay(list: Transaction[]) {
  const map = new Map<string, Transaction[]>();
  for (const t of [...list].sort((a, b) => (a.date === b.date ? 0 : a.date < b.date ? 1 : -1))) {
    map.set(t.date, [...(map.get(t.date) ?? []), t]);
  }
  return [...map.entries()].map(([date, items]) => ({ date, items, total: items.reduce((s, t) => s + signed(t), 0) }));
}

/** Id da fatia "Outras" da rosca (soma das categorias depois das 5 maiores). */
export const OTHER_SLICE_ID = 'outros_resto';

/** As 5 categorias que mais gastaram + "Outras" com o resto, da maior para a menor. */
export function topCategories(spent: Map<string, number>, max = 5): [string, number][] {
  const list = [...spent.entries()].sort((a, b) => b[1] - a[1]);
  const top = list.slice(0, max);
  const rest = list.slice(max).reduce((s, [, v]) => s + v, 0);
  return rest > 0 ? [...top, [OTHER_SLICE_ID, rest]] : top;
}

/**
 * "Dava para pagar 2 meses de internet": compara o gasto por impulso com a conta fixa
 * mais cara que ainda caiba no valor. null quando não há comparação possível.
 */
export function impulseComparison(impulseTotal: number, fixedBills: FixedBillItem[]): string | null {
  if (!impulseTotal) return null;
  const bill = [...fixedBills].filter((b) => b.value > 0 && b.value <= impulseTotal).sort((a, b) => b.value - a.value)[0];
  if (!bill) return null;
  const times = Math.floor(impulseTotal / bill.value);
  const name = bill.title
    .replace(/^(Conta de|Plano de)\s+/i, '')
    .replace(/\s+bill$/i, '')
    .split(/[/(]/)[0]
    .trim()
    .toLowerCase();
  return tr(txMsg.couldPay, { n: times, months: tr(times === 1 ? txMsg.monthOne : txMsg.monthMany), name });
}

/** Aviso de limite do cartão "Para onde foi o dinheiro" (mesma conta da aba Limites). */
export type LimitAlert = Pick<LimitRowData, 'id' | 'label' | 'used' | 'left'>;

/** Categoria mais perto de estourar o limite (LIM-RF02/RF03), ou undefined se não houver limites. */
export const closestLimit = (budgets: CategoryBudgetItem[]): LimitAlert | undefined => buildLimitRows(budgets)[0];
