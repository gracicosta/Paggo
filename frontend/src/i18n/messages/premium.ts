import type { Messages } from '..';

/** Janela do Premium (#23, opção A) e cartão "Meu plano" das Configurações. */
export const premiumMsg = {
  title: { pt: 'Paggo Premium', en: 'Paggo Premium' },
  perMonth: { pt: 'por mês', en: 'a month' },
  cancelNote: {
    pt: 'Cancele quando quiser, sem multa. Você usa até o fim do mês pago.',
    en: 'Cancel whenever you want, with no fee. You keep it until the end of the month you paid for.',
  },
  compare: { pt: 'Comparação entre o plano grátis e o Premium', en: 'Free plan and Premium compared' },
  free: { pt: 'Grátis', en: 'Free' },
  premium: { pt: 'Premium', en: 'Premium' },
  included: { pt: 'Incluído', en: 'Included' },

  // Linhas da comparação
  rowLimits: { pt: 'Limites por categoria', en: 'Category limits' },
  rowSubs: { pt: 'Assinaturas', en: 'Subscriptions' },
  rowGoals: { pt: 'Metas ao mesmo tempo', en: 'Goals at the same time' },
  rowChart: { pt: 'Gráfico do saldo', en: 'Balance chart' },
  rowAiPlan: { pt: 'Plano da IA', en: 'AI plan' },
  rowChat: { pt: 'Perguntas ao assistente', en: 'Assistant questions' },
  rowCategories: { pt: 'Categorias suas', en: 'Your own categories' },
  rowA11y: { pt: 'Acessibilidade e idiomas', en: 'Accessibility and languages' },
  months: { pt: '{n} meses', en: '{n} months' },
  perMonthN: { pt: '{n} por mês', en: '{n} a month' },
  all: { pt: 'Todas', en: 'All' },
  unlimited: { pt: 'Sem limite', en: 'Unlimited' },
  wholeYear: { pt: 'Ano todo', en: 'Whole year' },

  // Botões e avisos
  subscribe: { pt: 'Assinar por {price}/mês', en: 'Subscribe for {price}/month' },
  opening: { pt: 'Abrindo o pagamento…', en: 'Opening payment…' },
  notNow: { pt: 'Agora não', en: 'Not now' },
  secure: {
    pt: 'O pagamento é feito numa página segura. Depois você volta para o Paggo.',
    en: 'Payment happens on a secure page. Then you come back to Paggo.',
  },
  soon: {
    pt: 'O pagamento chega em breve. Quando chegar, é só assinar por aqui ou em Configurações → Meu plano. Por enquanto, siga no plano grátis.',
    en: 'Payment is coming soon. When it arrives, just subscribe here or in Settings → My plan. For now, stay on the free plan.',
  },

  // Por que a janela abriu
  reasonGoals: {
    pt: 'Você já tem {n} metas em andamento, o máximo do plano grátis.',
    en: 'You already have {n} goals in progress, the most the free plan allows.',
  },
  reasonLimits: {
    pt: 'Você já tem limites em {n} categorias, o máximo do plano grátis. Para criar outro, remova um ou assine o Premium.',
    en: 'You already have limits on {n} categories, the most the free plan allows. To create another, remove one or subscribe to Premium.',
  },
  reasonSubs: {
    pt: 'Você já tem {n} assinaturas, o máximo do plano grátis. Para cadastrar outra, remova uma ou assine o Premium.',
    en: 'You already have {n} subscriptions, the most the free plan allows. To add another, remove one or subscribe to Premium.',
  },
  reasonChart: {
    pt: 'No plano grátis, o gráfico mostra os últimos {n} meses.',
    en: 'On the free plan, the chart shows the last {n} months.',
  },
  reasonAiPlan: {
    pt: 'No plano grátis é {n} plano da IA por mês, e você já usou o deste mês.',
    en: 'The free plan includes {n} AI plan a month, and you already used this month’s.',
  },
  reasonCategories: {
    pt: 'No plano grátis são {n} categorias suas. Com o Premium, crie quantas quiser.',
    en: 'The free plan allows {n} custom categories. With Premium, create as many as you like.',
  },

  // Configurações → Meu plano
  myPlan: { pt: 'Meu plano', en: 'My plan' },
  myPlanFree: { pt: 'Você está no plano grátis.', en: 'You are on the free plan.' },
  myPlanPremium: { pt: 'Obrigado por apoiar o Paggo!', en: 'Thank you for supporting Paggo!' },
  freeRowText: {
    pt: '{limits} limites, {subs} assinaturas, {goals} metas e gráfico de {months} meses.',
    en: '{limits} limits, {subs} subscriptions, {goals} goals and a {months}-month chart.',
  },
  premiumRow: { pt: 'Premium · {price}/mês', en: 'Premium · {price}/month' },
  premiumRowText: { pt: 'Tudo liberado: sem limites e gráfico do ano todo.', en: 'Everything unlocked: no limits and the whole-year chart.' },
  seePremium: { pt: 'Ver o Premium', en: 'See Premium' },
} satisfies Messages;
