import { env } from '../config/env.js';
import { fmtMoney, type Lang } from './i18n.js';

/**
 * Motor de IA do Paggo: chama o Gemini (REST, sem SDK) quando GEMINI_API_KEY existe;
 * sem chave ou em caso de falha, cai para respostas determinísticas montadas com os
 * mesmos números — a demo nunca depende de internet nem de cota da API.
 *
 * LGPD: os prompts só recebem sanitizeForAi + totais do mês — nunca nome, e-mail, CPF ou IDs.
 */

export interface AiPlanActionApi {
  text: string;
  detail: string;
  tag: 'Meta' | 'Economia' | 'Dica' | 'Atenção';
}

export interface AiContext {
  plan: 'free' | 'premium';
  monthlyIncome: number;
  fixedBillsTotal: number;
  subscriptionsTotal: number;
  categories: Array<{ category: string; monthlyLimit: number; spent: number }>;
  piggyBanks: Array<{ id?: string | number; goalAmount: number; savedAmount: number; progressPct: number; title?: string; perMonth?: number }>;
  /** Totais do mês atual, vindos das transações. */
  month: { income: number; expense: number; balance: number };
  /** Dias restantes no mês corrente. */
  daysLeftInMonth?: number;
  /** 3 maiores gastos do mês (categoria + valor — sem descrição, LGPD). */
  topExpenses?: Array<{ category: string; amount: number }>;
  /** Boletos vencidos ou vencendo hoje. */
  overdueBills?: Array<{ name: string; amount: number; status: 'overdue' | 'today' }>;
  /** Cotações de mercado (Firecrawl; pode estar ausente). */
  market?: { usd: number; usdChangePct: number };
  /** Assinaturas com o preço atual no site oficial, quando disponível. */
  subscriptions?: Array<{ name: string; price: number; service?: string; sitePrice?: number }>;
}

/** Ação executável sugerida na resposta do chat (renderizada como botão no front). */
export interface ChatAction {
  type: 'deposit-goal' | 'log-expense';
  label: string;
  /** deposit-goal: índice do cofrinho no perfil. log-expense: id da categoria. */
  target: number | string;
}

const ASSISTANT_PROMPTS: Record<Lang, string> = {
  pt: `Você é o Paggo, o assistente financeiro do app de mesmo nome.
Regras de personalidade:
- Fale português brasileiro, curto e direto: no máximo 3 frases por resposta.
- Linguagem coloquial, como uma amiga que entende de dinheiro. Empatia primeiro.
- É PROIBIDO usar jargões: "CDI", "EBITDA", "amortização", "fluxo de caixa", "rentabilidade", "ativo", "passivo".
- Diga "dinheiro que entrou", "dinheiro que saiu", "quanto sobrou", "teto de gastos".
- Use os números do contexto quando existirem (limites, metas, boletos, cotações, dias restantes). Nunca peça dados pessoais.
- Não invente números: se faltar informação, diga o que a pessoa pode conferir no app.
- Quando fizer sentido, aponte o próximo passo prático (guardar no cofrinho, revisar uma categoria, anotar um gasto).`,
  en: `You are Paggo, the financial assistant of the app with the same name.
Personality rules:
- Speak plain English, short and direct: at most 3 sentences per reply.
- Casual language, like a friend who knows about money. Empathy first.
- FORBIDDEN jargon: "CDI", "EBITDA", "amortization", "cash flow", "yield", "asset", "liability".
- Say "money that came in", "money that went out", "how much is left", "spending cap".
- Use the numbers from the context when they exist (limits, goals, bills, quotes, days left). Never ask for personal data.
- Do not invent numbers: if information is missing, say what the person can check in the app.
- When it makes sense, point to a practical next step (put money in the piggy bank, review a category, log an expense).`,
};

/** Mantido para compatibilidade; em rotas novas use assistantSystemPrompt(lang). */
export const ASSISTANT_SYSTEM_PROMPT = ASSISTANT_PROMPTS.pt;

export const assistantSystemPrompt = (lang: Lang = 'pt') => ASSISTANT_PROMPTS[lang];

const PLAN_RULES: Record<Lang, string> = {
  pt: `Você monta um plano de ação mensal. Responda APENAS um array JSON (sem markdown, sem texto fora do array)
com 3 objetos no formato:
[{"text":"ação com **valor** em negrito","detail":"uma linha explicando o porquê","tag":"Meta|Economia|Dica|Atenção"}]
Regras: sempre uma ação de Meta (cofrinho ou reserva), uma de Economia (categoria com limite) e a terceira
livre (Dica ou Atenção). Valores em reais do contexto, prazos concretos.`,
  en: `You build a monthly action plan. Reply ONLY with a JSON array (no markdown, no text outside the array)
with 3 objects in the format:
[{"text":"action with **amount** in bold","detail":"one line explaining why","tag":"Meta|Economia|Dica|Atenção"}]
Rules: always one Meta action (piggy bank or reserve), one Economia action (category with a cap) and a third
free one (Dica or Atenção). Amounts in BRL from the context, concrete deadlines. Keep tag values exactly as listed.`,
};

const planSystemPrompt = (lang: Lang) => `${ASSISTANT_PROMPTS[lang]}\n\n${PLAN_RULES[lang]}`;

const PLAN_TAG = new Set(['Meta', 'Economia', 'Dica', 'Atenção']);

async function gemini(prompt: string, system: string, maxTokens = 1024): Promise<string | null> {
  if (!env.geminiApiKey) return null;
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${env.geminiModel}:generateContent?key=${env.geminiApiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: system }] },
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          // thinkingBudget 0: Gemini 3 "pensa" antes de responder e os tokens de
          // raciocínio contam no maxOutputTokens — sem isso a resposta corta no meio.
          generationConfig: { temperature: 0.4, maxOutputTokens: maxTokens, thinkingConfig: { thinkingBudget: 0 } },
        }),
        signal: AbortSignal.timeout(15000),
      },
    );
    if (!res.ok) return null;
    const data = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
    return data.candidates?.[0]?.content?.parts?.[0]?.text ?? null;
  } catch {
    return null;
  }
}

const ctxJson = (ctx: AiContext) => JSON.stringify(ctx, null, 0);

/* ----------------------------- Plano com IA ----------------------------- */

function parsePlan(raw: string): AiPlanActionApi[] | null {
  const cleaned = raw.replace(/```(?:json)?/g, '').trim();
  const start = cleaned.indexOf('[');
  const end = cleaned.lastIndexOf(']');
  if (start < 0 || end <= start) return null;
  try {
    const arr = JSON.parse(cleaned.slice(start, end + 1)) as unknown[];
    const actions = arr
      .map((a) => a as Partial<AiPlanActionApi>)
      .filter((a): a is AiPlanActionApi =>
        Boolean(a?.text && a.detail && a.tag && PLAN_TAG.has(a.tag)),
      );
    return actions.length ? actions.slice(0, 4) : null;
  } catch {
    return null;
  }
}

/** Meta sem prazo: sugere guardar 10% da renda por mês (múltiplo de R$ 10, sem passar do que falta). */
export function suggestedSaving(left: number, monthlyIncome: number) {
  return Math.min(Math.ceil(left), Math.max(10, Math.round((monthlyIncome * 0.1) / 10) * 10));
}

/** Meta em andamento mais perto de terminar (a mesma que o painel destaca). */
export function focusGoal(goals: AiContext['piggyBanks']) {
  return goals
    .filter((g) => g.goalAmount > g.savedAmount)
    .sort((a, b) => a.goalAmount - a.savedAmount - (b.goalAmount - b.savedAmount))[0];
}

/** Plano determinístico com os mesmos dados da IA (fallback sem chave/cota). */
export function buildLocalPlan(ctx: AiContext, lang: Lang = 'pt'): AiPlanActionApi[] {
  const actions: AiPlanActionApi[] = [];
  const en = lang === 'en';
  const brl = (v: number) => `R$ ${fmtMoney(Math.round(v), lang)}`;
  // Mesma meta e mesmo valor por mês que o painel e a tela de Metas mostram
  const goal = focusGoal(ctx.piggyBanks);
  const leftover = ctx.month.income - ctx.month.expense;

  // 1. Meta
  if (goal) {
    const left = goal.goalAmount - goal.savedAmount;
    // Com prazo: o valor da tela de Metas. Sem prazo: 10% da renda (mesma regra do painel).
    const perMonth = goal.perMonth || suggestedSaving(left, ctx.monthlyIncome);
    actions.push({
      text: en
        ? `Save **${brl(perMonth)} a month** in the piggy bank.`
        : `Guarde **${brl(perMonth)} por mês** no cofrinho.`,
      detail: en
        ? `${brl(left)} left to reach the goal (${goal.progressPct}% done).`
        : `Faltam ${brl(left)} para a meta (${goal.progressPct}% completa).`,
      tag: 'Meta',
    });
  } else {
    actions.push({
      text: en
        ? `${brl(Math.max(leftover, 0))} left this month: move part of it into a reserve.`
        : `Sobrou ${brl(Math.max(leftover, 0))} no mês: mande uma parte para uma reserva.`,
      detail: en
        ? 'A reserve avoids a squeeze when an unexpected expense shows up.'
        : 'Uma reserva evita aperto quando aparece gasto inesperado.',
      tag: 'Meta',
    });
  }

  // 2. Economia: categoria mais apertada com teto
  const tight = ctx.categories
    .filter((c) => c.monthlyLimit > 0)
    .sort((a, b) => b.spent / b.monthlyLimit - a.spent / a.monthlyLimit)[0];
  if (tight) {
    const weekly = Math.max(10, Math.round((tight.monthlyLimit - tight.spent) / 4));
    actions.push({
      text: en
        ? `Try to spend up to **${brl(weekly)} a week** on ${tight.category.toLowerCase()}.`
        : `Tente gastar até **${brl(weekly)} por semana** em ${tight.category.toLowerCase()}.`,
      detail: en
        ? `${brl(tight.spent)} already spent out of the ${brl(tight.monthlyLimit)} cap.`
        : `Já saiu ${brl(tight.spent)} do teto de ${brl(tight.monthlyLimit)}.`,
      tag: 'Economia',
    });
  } else {
    actions.push({
      text: en
        ? 'Set a cap for the category that weighs the most this month.'
        : 'Defina um teto para a categoria que mais pesa no mês.',
      detail: en
        ? 'Limits warn you when you get close to 80% of the agreed amount.'
        : 'Limites mostram quando chegar perto de 80% do combinado.',
      tag: 'Economia',
    });
  }

  // 3. Atenção ou Dica
  if (ctx.month.balance < 0) {
    actions.push({
      text: en
        ? `The month ended **${brl(-ctx.month.balance)} in the red**.`
        : `O mês fechou **${brl(-ctx.month.balance)} no vermelho**.`,
      detail: en
        ? 'Cut the biggest impulse expense first — it is the fastest fix.'
        : 'Corte o maior gasto por impulso primeiro — é o ajuste mais rápido.',
      tag: 'Atenção',
    });
  } else if (ctx.subscriptionsTotal > 0) {
    actions.push({
      text: en
        ? `Your subscriptions add up to **${brl(ctx.subscriptionsTotal)}/month** (${brl(ctx.subscriptionsTotal * 12)}/year).`
        : `Suas assinaturas somam **${brl(ctx.subscriptionsTotal)}/mês** (${brl(ctx.subscriptionsTotal * 12)}/ano).`,
      detail: en
        ? 'Cancelling the one you use least already frees up money for the goal.'
        : 'Cancelar a que você menos usa já libera dinheiro para a meta.',
      tag: 'Dica',
    });
  } else {
    actions.push({
      text: en
        ? `You still have **${brl(Math.max(leftover, 0))}** left in this month's plan.`
        : `Ainda sobram **${brl(Math.max(leftover, 0))}** no plano do mês.`,
      detail: en
        ? 'Log the day-to-day expenses to see where that money goes.'
        : 'Anote os gastos do dia a dia para ver para onde esse valor vai.',
      tag: 'Dica',
    });
  }

  return actions;
}

export async function generatePlan(
  ctx: AiContext,
  lang: Lang = 'pt',
): Promise<{ actions: AiPlanActionApi[]; source: 'gemini' | 'local' }> {
  const prompt =
    lang === 'en'
      ? `Financial context for the month (JSON): ${ctxJson(ctx)}\nBuild the action plan.`
      : `Contexto financeiro do mês (JSON): ${ctxJson(ctx)}\nMonte o plano de ação.`;
  const raw = await gemini(prompt, planSystemPrompt(lang));
  const parsed = raw ? parsePlan(raw) : null;
  return parsed ? { actions: parsed, source: 'gemini' } : { actions: buildLocalPlan(ctx, lang), source: 'local' };
}

/* ---------------------------- Assistente (chat) ---------------------------- */

const norm = (s: string) => s.toLowerCase();

/** Palavras da pergunta → categoria do contexto ("pizza|ifood|mercado" → alimentacao etc.). */
const CATEGORY_WORDS: [RegExp, RegExp][] = [
  [/aliment|comida|mercado|delivery|ifood|pizza|lanche|restaurante|supermercado|food|grocer|takeout/i, /aliment|mercado/i],
  [/transporte|uber|99|gasolina|combustível|combustivel|ônibus|onibus|metrô|metro|transport|subway|fuel|\bbus\b/i, /transport/i],
  [/saúde|saude|remédio|remedio|farmácia|farmacia|médico|medico|health|medicine|pharmacy|doctor/i, /sa[úu]de|health/i],
  [/lazer|cinema|jogo|game|show|bar|viagem|passeio|fun|movie|concert|trip/i, /lazer|leisure|fun/i],
  [/educa|curso|faculdade|livro|escola|course|college|school|\bbook/i, /educa/i],
  [/casa|aluguel|luz|energia|condomínio|condominio|internet|rent|electricity|\bhome\b|\bhouse\b/i, /casa|moradia|home|rent/i],
  [/assinatura|netflix|spotify|streaming|prime|membership/i, /assinatura|subscription/i],
  [/compra|roupa|shopping|loja|pessoal|clothes|store|personal/i, /pessoais|compra|personal|shopping/i],
];

/** Palavras da frase → id da categoria da transação (para o botão "Anotar esse gasto"). */
const CATEGORY_IDS: [RegExp, string][] = [
  [/aliment|comida|mercado|supermercado|food|grocer|takeout/i, 'alimentacao'],
  [/transporte|uber|gasolina|combust|ônibus|onibus|metrô|metro|transport|subway|fuel|\bbus\b/i, 'transporte'],
  [/saúde|saude|remédio|remedio|farmácia|farmacia|médico|medico|health|medicine|pharmacy|doctor/i, 'saude'],
  [/lazer|cinema|show|bar|passeio|fun|movie|concert/i, 'lazer'],
  [/curso|faculdade|livro|escola|course|college|school|\bbook/i, 'educacao'],
  [/aluguel|luz|energia|condomínio|condominio|internet|rent|electricity/i, 'casa'],
  [/roupa|shopping|loja|clothes|store/i, 'despesasPessoais'],
];

function categoryFromMessage(m: string): RegExp | null {
  return CATEGORY_WORDS.find(([re]) => re.test(m))?.[1] ?? null;
}

/** Ações práticas por intenção — independente de a resposta vir do Gemini ou do fallback. */
export function chatActionsFor(message: string, ctx: AiContext, lang: Lang = 'pt'): ChatAction[] {
  const m = norm(message);
  const goalIdx = ctx.piggyBanks.findIndex((g) => g.goalAmount > g.savedAmount);
  const actions: ChatAction[] = [];

  if (/guardar|depositar|aporte|juntar|cofrinho|meta|save|deposit|goal|piggy/.test(m) && goalIdx >= 0) {
    const goal = ctx.piggyBanks[goalIdx];
    if (goal.id) {
      actions.push({
        type: 'deposit-goal',
        label: lang === 'en' ? 'Save R$ 50 now' : 'Guardar R$ 50 agora',
        target: goal.id,
      });
    }
  }
  // "Anotar esse gasto" só em afirmações/pedidos — perguntas ("quanto gastei?") não levam botão.
  const isQuestion = /quanto|qual|como|posso|por que|porque|how much|what|can i|why/.test(m);
  const wantsTips = /economiz|gastar menos|cortar|reduzir|diminuir|poupar|dica|save money|spend less|cut|reduce|tip/.test(m);
  const foodWords = /pizza|ifood|delivery|lanche|hamburg|restaurante|burger|takeout|eat out|order food/;
  if (!wantsTips && (foodWords.test(m) || (!isQuestion && /gastei|comprei|paguei|spent|bought|\bpaid\b/.test(m)))) {
    // Comida vai para alimentação; o resto, para a categoria que a frase citar (ou "outros").
    const target = foodWords.test(m)
      ? 'alimentacao'
      : (CATEGORY_IDS.find(([re]) => re.test(m))?.[1] ?? 'outros');
    actions.push({ type: 'log-expense', label: lang === 'en' ? 'Log this expense' : 'Anotar esse gasto', target });
  }
  return actions;
}

/** Respostas determinísticas do assistente (fallback): cobrem as perguntas da demo e casos comuns. */
export function buildLocalChatReply(message: string, ctx: AiContext, lang: Lang = 'pt'): string {
  const m = norm(message);
  const en = lang === 'en';
  const brl = (v: number) => `R$ ${fmtMoney(Math.round(v), lang)}`;
  const food = ctx.categories.find((c) => /aliment|mercado|delivery|comida|food|grocer/i.test(c.category));

  // "quanto gastei com/em X?" → soma real da categoria no mês
  if (/quanto gastei|gasto com|gastei em|gastei no|gastei na|how much did i spend|spent on|spent at|spending on/.test(m)) {
    const re = categoryFromMessage(m);
    const cat = re ? ctx.categories.find((c) => re.test(c.category)) : null;
    if (cat) {
      const lim = cat.monthlyLimit > 0 ? (en ? ` out of the ${brl(cat.monthlyLimit)} cap` : ` do teto de ${brl(cat.monthlyLimit)}`) : '';
      const warn =
        cat.monthlyLimit > 0 && cat.spent / cat.monthlyLimit >= 0.8
          ? en
            ? ' Watch it — past 80% of the agreed amount.'
            : ' Olho nela — passou de 80% do combinado.'
          : '';
      return en
        ? `This month ${brl(cat.spent)} already went to ${cat.category.toLowerCase()}${lim}.${warn}`
        : `Este mês já saíram ${brl(cat.spent)} em ${cat.category.toLowerCase()}${lim}.${warn}`;
    }
    return en
      ? `This month ${brl(ctx.month.expense)} went out in total. Tell me the category (food, transport, subscription…) and I break it down.`
      : `Este mês saíram ${brl(ctx.month.expense)} no total. Me diz a categoria (comida, transporte, assinatura…) que eu detalho.`;
  }

  // "qual meu maior gasto?" → top real do mês
  if (/maior gasto|gastando mais|onde mais gasto|mais pesou|biggest expense|spend the most|spending the most/.test(m)) {
    const top = ctx.topExpenses?.[0];
    if (top) {
      return en
        ? `The biggest expense this month so far is ${top.category.toLowerCase()}: ${brl(top.amount)}. ${ctx.topExpenses && ctx.topExpenses.length > 1 ? `Next comes ${ctx.topExpenses[1].category.toLowerCase()} (${brl(ctx.topExpenses[1].amount)}).` : ''}`
        : `O maior gasto do mês até agora é em ${top.category.toLowerCase()}: ${brl(top.amount)}. ${ctx.topExpenses && ctx.topExpenses.length > 1 ? `Depois vem ${ctx.topExpenses[1].category.toLowerCase()} (${brl(ctx.topExpenses[1].amount)}).` : ''}`;
    }
    return en
      ? "I haven't seen any expenses logged this month — log the first one in the Transactions tab and I'll start tracking."
      : 'Ainda não vi gastos registrados no mês — anota o primeiro na aba Transações que eu começo a acompanhar.';
  }

  // "dólar tá alto?" → cotação real do Firecrawl
  if (/dólar|dolar|cotação|cotacao|euro|dollar|exchange rate/.test(m)) {
    if (ctx.market) {
      const pct = Math.abs(ctx.market.usdChangePct).toFixed(1);
      return en
        ? `The dollar is at ${brl(ctx.market.usd)} today and ${ctx.market.usdChangePct >= 0 ? 'rose' : 'fell'} ${pct}% in the recent change.`
        : `O dólar está em ${brl(ctx.market.usd)} hoje e ${ctx.market.usdChangePct >= 0 ? 'subiu' : 'caiu'} ${pct}% na variação recente.`;
    }
    return en
      ? 'I could not get the quote now — the "Market today" card on the Dashboard shows the updated value.'
      : 'Não consegui a cotação agora — o card "Mercado hoje" no Dashboard mostra o valor atualizado.';
  }

  // "netflix/spotify subiu?" → preço oficial do site (Firecrawl)
  if (/subiu|aumentou|ficou mais caro|went up|more expensive|raised the price|price increase/.test(m) && ctx.subscriptions?.length) {
    const diff = ctx.subscriptions.find((s) => s.sitePrice != null && Math.abs(s.sitePrice - s.price) >= 0.5);
    if (diff?.sitePrice != null) {
      if (en) {
        const dir = diff.sitePrice > diff.price ? `went up to ${brl(diff.sitePrice)}` : `dropped to ${brl(diff.sitePrice)}`;
        return `Yes! On the official site, "${diff.name}" ${dir} — you pay ${brl(diff.price)}. Worth checking if it is still worth keeping.`;
      }
      const dir = diff.sitePrice > diff.price ? `subiu para ${brl(diff.sitePrice)}` : `caiu para ${brl(diff.sitePrice)}`;
      return `Sim! No site oficial, "${diff.name}" ${dir} — você paga ${brl(diff.price)}. Vale conferir se vale manter.`;
    }
    return en
      ? 'From the official prices I checked, your subscriptions are still at the agreed value. If something changed on your bill, check the Subscriptions tab.'
      : 'Pelos preços oficiais que consultei, suas assinaturas seguem no valor combinado. Se algo mudou na sua fatura, confere na aba Assinaturas.';
  }

  // "fim do mês / dias que faltam / quanto posso gastar por dia"
  if (/fim do mês|fim de mês|dias restantes|por dia|até o dia|receber|salário cai|end of the month|days left|per day|a day|payday/.test(m)) {
    if (ctx.daysLeftInMonth != null) {
      const { balance } = ctx.month;
      const perDay = ctx.daysLeftInMonth > 0 ? balance / ctx.daysLeftInMonth : balance;
      if (balance > 0) {
        return en
          ? `${ctx.daysLeftInMonth} days left until the month turns and ${brl(balance)} left. That is about ${brl(Math.max(perDay, 0))} a day without squeezing.`
          : `Faltam ${ctx.daysLeftInMonth} dias para o mês virar e sobraram ${brl(balance)}. Dá cerca de ${brl(Math.max(perDay, 0))} por dia sem apertar.`;
      }
      return en
        ? `${ctx.daysLeftInMonth} days left and the month is already ${brl(-balance)} in the red — better hold the free spending until it turns.`
        : `Faltam ${ctx.daysLeftInMonth} dias e o mês já está ${brl(-balance)} no vermelho — melhor segurar os gastos livres até a virada.`;
    }
    return en
      ? 'Count the days until the month turns and split what is left — it is the simplest way to avoid a squeeze at the end.'
      : 'Conta os dias até a virada do mês e divide o que sobrou — é a forma mais simples de não apertar no fim.';
  }

  // boletos vencidos com dados reais
  if (/boleto|conta vencida|vencido|atrasad|\bbill|overdue|late payment/.test(m) && ctx.overdueBills?.length) {
    const b = ctx.overdueBills[0];
    return en
      ? `Heads up: "${b.name}" for ${brl(b.amount)} ${b.status === 'overdue' ? 'is already overdue' : 'is due today'} — the sooner you pay, the smaller the fee.`
      : `Atenção: "${b.name}" de ${brl(b.amount)} ${b.status === 'overdue' ? 'já venceu' : 'vence hoje'} — quanto antes pagar, menos multa.`;
  }

  // "como economizar no delivery/mercado?" → dica de economia, não "pode pedir"
  if (/economiz|gastar menos|cortar|reduzir|diminuir|poupar|dica|save money|spend less|cut back|reduce|tip/.test(m)) {
    const re = categoryFromMessage(m);
    const cat = (re ? ctx.categories.find((c) => re.test(c.category)) : null) ?? food;
    if (cat && cat.monthlyLimit > 0) {
      const left = cat.monthlyLimit - cat.spent;
      const weekly = Math.max(0, left) / Math.max(1, Math.ceil((ctx.daysLeftInMonth ?? 7) / 7));
      if (en) {
        return left > 0
          ? `In ${cat.category.toLowerCase()} there is still ${brl(left)} left of the cap. Try to stay at ${brl(weekly)} a week and swap one order for home cooking: it already makes a difference.`
          : `${cat.category} already went over the cap this month. Hold this category until the turn and, next month, agree on an amount per week.`;
      }
      return left > 0
        ? `Em ${cat.category.toLowerCase()} ainda restam ${brl(left)} do teto. Tente ficar em ${brl(weekly)} por semana e troque um pedido por comida de casa: já faz diferença.`
        : `${cat.category} já passou do teto este mês. Segure essa categoria até a virada e, no mês que vem, combine um valor por semana.`;
    }
    return en
      ? 'Start with what weighs the most: see "Where you spent the most" in Insights and create a limit for that category. Paggo warns you at 80%.'
      : 'Comece pelo que mais pesa: veja "Onde você mais gastou" nos Insights e crie um limite para essa categoria. O Paggo avisa quando chegar em 80%.';
  }

  if (/pizza|ifood|delivery|lanche|hamburg|restaurante|comer fora|pedir|burger|takeout|eat out|order food/.test(m)) {
    if (food && food.monthlyLimit > 0) {
      const left = food.monthlyLimit - food.spent;
      if (en) {
        if (left <= 0) return `Better leave it for tomorrow: the ${food.category.toLowerCase()} cap already blew. If you order, you pass the month's agreed amount.`;
        if (left <= 100) return `You can, but carefully: only ${brl(left)} left in the ${food.category.toLowerCase()} cap. How about splitting the bill?`;
        return `Go ahead! There is still ${brl(left)} left in the ${food.category.toLowerCase()} cap this month.`;
      }
      if (left <= 0) return `Melhor deixar para amanhã: o teto de ${food.category.toLowerCase()} já estourou. Se pedir, passa do combinado do mês.`;
      if (left <= 100) return `Dá, mas com cuidado: só restam ${brl(left)} no teto de ${food.category.toLowerCase()}. Que tal dividir a conta?`;
      return `Pode pedir! Ainda restam ${brl(left)} no teto de ${food.category.toLowerCase()} este mês.`;
    }
    return en
      ? 'Order with peace of mind — you have not set a food cap yet. If you want, create a limit in the Limits tab so Paggo warns you before it gets tight.'
      : 'Pode pedir com tranquilidade — você ainda não definiu teto para comida. Se quiser, crie um limite na aba Limites para o Paggo te avisar antes de apertar.';
  }

  if (/meta|viagem|cofrinho|guardar|juntar|falta|goal|trip|piggy|save up|saving for/.test(m)) {
    const goal = focusGoal(ctx.piggyBanks);
    if (goal) {
      const left = goal.goalAmount - goal.savedAmount;
      if (en) {
        const title = goal.title ? ` for "${goal.title}"` : '';
        return `${brl(left)} to go${title}. You already saved ${goal.progressPct}% — every deposit, even a small one, shortens the way.`;
      }
      const title = goal.title ? ` para "${goal.title}"` : '';
      return `Faltam ${brl(left)}${title}. Você já guardou ${goal.progressPct}% — cada depósito, mesmo pequeno, encurta o caminho.`;
    }
    return en
      ? "You don't have a goal in progress yet. How about creating a piggy bank in the Goals tab? It can be a trip, a reserve or anything you want."
      : 'Você ainda não tem uma meta em andamento. Que tal criar um cofrinho na aba Metas? Pode ser viagem, reserva ou o que quiser.';
  }

  if (/boleto|atrasar|vencer|luz|conta|multa|\bbill|due date|late fee|overdue/.test(m)) {
    return en
      ? 'Late bills usually charge a fee and daily interest — the sooner you pay, the less it weighs. If money is tight, check the Bills tab to see which one is due first and pay that one.'
      : 'Boletos atrasados costumam ter multa e juros por dia — quanto antes pagar, menos pesa. Se estiver apertado, veja na aba Boletos qual vence primeiro e pague esse.';
  }

  if (/assinatura|netflix|spotify|streaming|prime|membership/.test(m)) {
    if (ctx.subscriptionsTotal > 0) {
      return en
        ? `Your subscriptions add up to ${brl(ctx.subscriptionsTotal)} a month — ${brl(ctx.subscriptionsTotal * 12)} a year. Do you use them all? Cancelling one already frees money for the piggy bank.`
        : `Suas assinaturas somam ${brl(ctx.subscriptionsTotal)} por mês — ${brl(ctx.subscriptionsTotal * 12)} por ano. Usa todas? Cancelar uma já libera dinheiro para o cofrinho.`;
    }
    return en
      ? 'You have not added subscriptions in onboarding. If you have any, it is worth logging them so Paggo adds them to the month.'
      : 'Você não cadastrou assinaturas no onboarding. Se tiver alguma, vale anotar para o Paggo somar no mês.';
  }

  if (/saldo|quanto tenho|quanto sobrou|sobrou|balance|how much do i have|how much is left|left over/.test(m)) {
    const { income, expense, balance } = ctx.month;
    return en
      ? `This month ${brl(income)} came in and ${brl(expense)} went out. ${balance >= 0 ? `${brl(balance)} left so far.` : `${brl(-balance)} short to end in the black.`}`
      : `Este mês entraram ${brl(income)} e saíram ${brl(expense)}. ${balance >= 0 ? `Sobraram ${brl(balance)} até agora.` : `Faltam ${brl(-balance)} para fechar no azul.`}`;
  }

  if (/economizar|guardar mais|sobrar mais|cortar|save more|cut back/.test(m)) {
    const tight = ctx.categories.filter((c) => c.monthlyLimit > 0).sort((a, b) => b.spent / b.monthlyLimit - a.spent / a.monthlyLimit)[0];
    if (tight) {
      return en
        ? `The easiest first cut is ${tight.category.toLowerCase()}: ${brl(tight.spent)} already went out of the ${brl(tight.monthlyLimit)} cap. Holding this category until the end of the month helps a lot.`
        : `O primeiro corte mais fácil é ${tight.category.toLowerCase()}: já saiu ${brl(tight.spent)} do teto de ${brl(tight.monthlyLimit)}. Segurar essa categoria até o fim do mês já ajuda bastante.`;
    }
    return en
      ? 'Start by looking at impulse expenses in the Transactions tab — cutting one per week already makes a difference at the end of the month.'
      : 'Comece olhando os gastos por impulso na aba Transações — cortar um por semana já faz diferença no fim do mês.';
  }

  return en
    ? 'I can help with limits, bills, subscriptions, goals, spending by category and quotes. Try: "Can I order pizza today?", "How much did I spend on food?" or "How is the dollar doing?".'
    : 'Posso ajudar com limites, boletos, assinaturas, metas, gastos por categoria e cotações. Tente: "Posso pedir pizza hoje?", "Quanto gastei com comida?" ou "Como está o dólar?".';
}

export async function chat(
  message: string,
  ctx: AiContext,
  history: { role: string; text: string }[] = [],
  lang: Lang = 'pt',
): Promise<{ reply: string; source: 'gemini' | 'local'; actions: ChatAction[] }> {
  const en = lang === 'en';
  const user = en ? 'Person' : 'Pessoa';
  const hist = history.slice(-6).map((h) => `${h.role === 'user' ? user : 'Paggo'}: ${h.text}`).join('\n');
  const prompt = `${hist ? `${hist}\n` : ''}${user}: ${message}\n\n${
    en ? 'Financial context (JSON, use the numbers when useful)' : 'Contexto financeiro (JSON, use os números quando útil)'
  }: ${ctxJson(ctx)}`;
  const raw = await gemini(prompt, assistantSystemPrompt(lang), 512);
  const actions = chatActionsFor(message, ctx, lang);
  return raw
    ? { reply: raw.trim(), source: 'gemini', actions }
    : { reply: buildLocalChatReply(message, ctx, lang), source: 'local', actions };
}
