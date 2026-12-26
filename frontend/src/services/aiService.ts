import type { AiPlanAction } from '../types/auth';
import { ApiError, apiRequest, readAuthToken } from './apiClient';
import { brlInt } from '../utils/format';
import { tr } from '../i18n';
import { aiLocalMsg as L, chatMsg } from '../i18n/messages/assistant';
import { budgetName } from '../data/transactionCategories';

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * Plano com IA e Assistente do Paggo.
 * Com sessão ativa chama POST /ai/plan e POST /assistant/chat (Gemini no servidor,
 * com fallback local lá). Sem API, usa os mesmos fallbacks aqui com os números
 * que a tela já tem — o chat e o plano respondem em qualquer modo.
 */

export interface ChatMsg {
  role: 'user' | 'assistant';
  text: string;
}

/** Recorte dos dados da tela usado nos fallbacks locais (espelha o AiContext do servidor). */
export interface AiUiContext {
  /** R$ que ainda cabe no teto de alimentação (null = sem teto). */
  foodLeft?: number | null;
  foodLabel?: string;
  /** Meta em andamento mais próxima do fim. */
  goalId?: number;
  goalTitle?: string;
  goalLeft?: number | null;
  /** Quanto guardar por mês até o prazo (o mesmo valor da tela de Metas; 0 = sem prazo). */
  goalPerMonth?: number;
  goalPct?: number;
  subsTotal?: number;
  monthIncome?: number;
  monthExpense?: number;
  /** Categoria com teto mais apertada. */
  topCatLabel?: string;
  topCatLimit?: number;
  topCatSpent?: number;
}

/**
 * Meta sem prazo: sugere guardar 10% da renda por mês (múltiplo de R$ 10, sem passar do que falta).
 * Mesma regra do servidor (suggestedSaving em backend/src/utils/ai.ts) e do insight do painel.
 */
export function suggestedSaving(left: number, monthlyIncome: number) {
  return Math.min(Math.ceil(left), Math.max(10, Math.round((monthlyIncome * 0.1) / 10) * 10));
}

/**
 * Monta o recorte da tela usado nos fallbacks locais (Dashboard e chat chamam daqui,
 * com os mesmos dados que alimentam os cards).
 */
export function buildAiUiContext(input: {
  income: number;
  expense: number;
  budgets: Array<{ id: string; name: string; limit: number; spent: number }>;
  subscriptionsTotal: number;
  goal?: { id?: number; title: string; left: number; progress: number; perMonth?: number } | null;
}): AiUiContext {
  const food = input.budgets.find((b) => b.id === 'alimentacao');
  const top = input.budgets.filter((b) => b.limit > 0).sort((a, b) => b.spent / b.limit - a.spent / a.limit)[0];
  return {
    foodLeft: food && food.limit > 0 ? food.limit - food.spent : null,
    // Nome no idioma da tela (o salvo no perfil está em português)
    foodLabel: food ? budgetName(food.id, food.name) : tr(L.food),
    goalId: input.goal?.id,
    goalTitle: input.goal?.title,
    goalLeft: input.goal ? input.goal.left : null,
    goalPerMonth: input.goal?.perMonth ?? 0,
    goalPct: input.goal ? Math.round(input.goal.progress * 100) : 0,
    subsTotal: input.subscriptionsTotal,
    monthIncome: input.income,
    monthExpense: input.expense,
    topCatLabel: top ? budgetName(top.id, top.name) : undefined,
    topCatLimit: top?.limit,
    topCatSpent: top?.spent,
  };
}

/* ------------------------------- Plano ------------------------------- */

/** Plano local: mesma lógica do fallback do servidor (Meta + Economia + terceira). */
export function localPlan(ui: AiUiContext): AiPlanAction[] {
  const actions: AiPlanAction[] = [];
  const balance = (ui.monthIncome ?? 0) - (ui.monthExpense ?? 0);

  if (ui.goalLeft != null && ui.goalLeft > 0) {
    const value = brlInt(ui.goalPerMonth || suggestedSaving(ui.goalLeft, ui.monthIncome ?? 0));
    const left = brlInt(ui.goalLeft);
    actions.push({
      text: ui.goalTitle ? tr(L.goalText, { value, name: ui.goalTitle }) : tr(L.goalTextNoName, { value }),
      detail: ui.goalPct ? tr(L.goalDetail, { value: left, pct: ui.goalPct }) : tr(L.goalDetailNoPct, { value: left }),
      tag: 'Meta',
    });
  } else {
    actions.push({
      text: tr(L.noGoalText),
      detail: tr(L.noGoalDetail),
      tag: 'Meta',
    });
  }

  if (ui.topCatLabel && ui.topCatLimit) {
    const weekly = Math.max(10, Math.round(((ui.topCatLimit - (ui.topCatSpent ?? 0)) / 4)));
    actions.push({
      text: tr(L.weekText, { value: brlInt(weekly), name: ui.topCatLabel.toLowerCase() }),
      detail: tr(L.weekDetail, { spent: brlInt(ui.topCatSpent ?? 0), limit: brlInt(ui.topCatLimit) }),
      tag: 'Economia',
    });
  } else {
    actions.push({
      text: tr(L.noLimitText),
      detail: tr(L.noLimitDetail),
      tag: 'Economia',
    });
  }

  if (balance < 0) {
    actions.push({
      text: tr(L.redText, { value: brlInt(-balance) }),
      detail: tr(L.redDetail),
      tag: 'Atenção',
    });
  } else if (ui.subsTotal) {
    actions.push({
      text: tr(L.subsText, { month: brlInt(ui.subsTotal), year: brlInt(ui.subsTotal * 12) }),
      detail: tr(L.subsDetail),
      tag: 'Dica',
    });
  } else {
    actions.push({
      text: tr(L.leftText, { value: brlInt(Math.max(balance, 0)) }),
      detail: tr(L.leftDetail),
      tag: 'Dica',
    });
  }

  return actions;
}

/**
 * Plano do mês. Quando a cota do grátis estoura no servidor (403), `blocked` traz
 * a mensagem de upgrade — a tela mostra o convite do Premium em vez das ações.
 */
export async function fetchAiPlan(ui: AiUiContext): Promise<{ actions: AiPlanAction[]; blocked?: string }> {
  if (readAuthToken()) {
    try {
      const res = await apiRequest<{ actions: AiPlanAction[] }>('/ai/plan', { method: 'POST' });
      if (res.actions?.length) return { actions: res.actions };
    } catch (err) {
      if (err instanceof ApiError && err.status === 403) return { actions: [], blocked: err.message };
      /* API fora do ar → plano local */
    }
  }
  return { actions: localPlan(ui) };
}

/* ---------------------------- Assistente ---------------------------- */

/**
 * Palavras que o assistente reconhece. As em inglês só valem como palavra inteira, para não
 * casar com pedaços de palavras em português ("late" em "chocolate", "trip" em "tripé").
 * (\b não serve: para ele, "é" já é fim de palavra.)
 */
const words = (pt: string, en: string) => new RegExp(`${pt}|(?<!\\p{L})(?:${en})(?!\\p{L})`, 'u');
/** Pedido de dica para gastar menos (não é "posso gastar?"). */
const WANTS_TIPS = words('economiz|gastar menos|cortar|reduzir|diminuir|poupar|dica', 'save money|spend less|cut|reduce|tips?');
const FOOD_WORDS = words('pizza|ifood|delivery|lanche|comida|mercado|aliment|restaurante', 'food|groceries|grocery|snacks?');
const ORDER_WORDS = words('pizza|ifood|delivery|lanche|hamburg|restaurante|comer fora|pedir', 'burgers?|eat out|order|takeout');
const GOAL_WORDS = words('meta|viagem|cofrinho|guardar|juntar|falta', 'goals?|trip|piggy bank|save|saving');
const BILL_WORDS = words('boleto|atrasar|vencer|luz|conta|multa', 'bills?|late|due|fine');
const SUBS_WORDS = words('assinatura|netflix|spotify|streaming|prime', 'subscriptions?');
const BALANCE_WORDS = words('saldo|quanto tenho|quanto sobrou|sobrou', 'balance|how much do i have|left over');
const DEPOSIT_WORDS = words('guardar|depositar|aporte|juntar|cofrinho|meta', 'save|deposit|piggy bank|goals?');
const QUESTION_WORDS = words('quanto|qual|como|posso|por que|porque', 'how|what|can i|why');
const DELIVERY_WORDS = words('pizza|ifood|delivery|lanche|hamburg|restaurante', 'burgers?|takeout');
const SPENT_WORDS = words('gastei|comprei|paguei', 'spent|bought|paid');

/** Respostas locais do assistente: espelha o fallback do servidor com os números da tela. */
export function localChat(message: string, ui: AiUiContext): string {
  const m = message.toLowerCase();
  const food = ui.foodLabel ?? tr(L.food);
  const foodShort = ui.foodLabel ?? tr(L.foodShort);

  // "como economizar no delivery?" → dica de economia (antes caía no "pode pedir")
  if (WANTS_TIPS.test(m)) {
    if (ui.foodLeft != null && FOOD_WORDS.test(m)) {
      return ui.foodLeft > 0
        ? tr(L.tipFoodLeft, { name: food, value: brlInt(ui.foodLeft) })
        : tr(L.tipFoodOver, { name: ui.foodLabel ?? cap(tr(L.food)) });
    }
    if (ui.topCatLabel && ui.topCatLimit) {
      return tr(L.tipTop, { name: ui.topCatLabel.toLowerCase(), spent: brlInt(ui.topCatSpent ?? 0), limit: brlInt(ui.topCatLimit) });
    }
    return tr(L.tipGeneric);
  }

  if (ORDER_WORDS.test(m)) {
    if (ui.foodLeft == null) return tr(L.orderNoLimit);
    if (ui.foodLeft <= 0) return tr(L.orderOver, { name: foodShort });
    if (ui.foodLeft <= 100) return tr(L.orderCareful, { name: foodShort, value: brlInt(ui.foodLeft) });
    return tr(L.orderOk, { name: foodShort, value: brlInt(ui.foodLeft) });
  }

  if (GOAL_WORDS.test(m)) {
    if (ui.goalLeft != null && ui.goalLeft > 0) {
      const vars = { value: brlInt(ui.goalLeft), name: ui.goalTitle ?? '', pct: ui.goalPct ?? 0 };
      return tr(ui.goalTitle ? L.goalLeft : L.goalLeftNoName, vars);
    }
    return tr(L.noGoal);
  }

  if (BILL_WORDS.test(m)) return tr(L.bills);

  if (SUBS_WORDS.test(m)) {
    if (ui.subsTotal) return tr(L.subs, { month: brlInt(ui.subsTotal), year: brlInt(ui.subsTotal * 12) });
    return tr(L.noSubs);
  }

  if (BALANCE_WORDS.test(m)) {
    const balance = (ui.monthIncome ?? 0) - (ui.monthExpense ?? 0);
    const head = tr(L.balance, { in: brlInt(ui.monthIncome ?? 0), out: brlInt(ui.monthExpense ?? 0) });
    return head + (balance >= 0 ? tr(L.balanceLeft, { value: brlInt(balance) }) : tr(L.balanceShort, { value: brlInt(-balance) }));
  }

  return tr(L.help);
}

export interface ChatAction {
  type: 'deposit-goal' | 'log-expense';
  label: string;
  target: number | string;
}

/** Ações locais espelham as do servidor (modo sem API). */
function localActionsFor(message: string, ui: AiUiContext): ChatAction[] {
  const m = message.toLowerCase();
  const actions: ChatAction[] = [];
  if (DEPOSIT_WORDS.test(m) && ui.goalId != null && (ui.goalLeft ?? 0) > 0) {
    actions.push({ type: 'deposit-goal', label: tr(chatMsg.actionDeposit), target: ui.goalId });
  }
  const isQuestion = QUESTION_WORDS.test(m);
  const food = DELIVERY_WORDS.test(m);
  if (!WANTS_TIPS.test(m) && (food || (!isQuestion && SPENT_WORDS.test(m)))) {
    actions.push({ type: 'log-expense', label: tr(chatMsg.actionLog), target: food ? 'alimentacao' : 'outros' });
  }
  return actions;
}

export async function sendChat(
  message: string,
  history: ChatMsg[],
  ui: AiUiContext,
): Promise<{ reply: string; actions: ChatAction[] }> {
  if (readAuthToken()) {
    try {
      const res = await apiRequest<{ reply: string; actions?: ChatAction[] }>('/assistant/chat', {
        method: 'POST',
        body: JSON.stringify({ message, history }),
      });
      if (res.reply) return { reply: res.reply, actions: res.actions ?? [] };
    } catch (err) {
      if (err instanceof ApiError && err.status === 403) return { reply: err.message, actions: [] };
      /* API fora do ar → resposta local */
    }
  }
  return { reply: localChat(message, ui), actions: localActionsFor(message, ui) };
}
