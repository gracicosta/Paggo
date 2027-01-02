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
  failed: {
    pt: 'Não deu para abrir o pagamento agora. Confira a internet e tente de novo.',
    en: 'Could not open the payment right now. Check your internet and try again.',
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
  renews: { pt: 'Renova em {date}. Sem multa para cancelar.', en: 'Renews on {date}. No fee to cancel.' },
  ends: { pt: 'Assinatura cancelada. O Premium vale até {date}.', en: 'Subscription canceled. Premium lasts until {date}.' },
  cancel: { pt: 'Cancelar assinatura', en: 'Cancel subscription' },

  // Janela "Cancelar a assinatura?"
  cancelTitle: { pt: 'Cancelar a assinatura?', en: 'Cancel the subscription?' },
  cancelText: {
    pt: 'Você continua no Premium até {date}. Depois, a conta volta para o plano grátis. Nada do que você anotou é apagado.',
    en: 'You stay on Premium until {date}. After that, your account goes back to the free plan. Nothing you saved is deleted.',
  },
  cancelTextNoDate: {
    pt: 'Você continua no Premium até o fim do mês já pago. Depois, a conta volta para o plano grátis. Nada do que você anotou é apagado.',
    en: 'You stay on Premium until the end of the month you paid for. After that, your account goes back to the free plan. Nothing you saved is deleted.',
  },
  keep: { pt: 'Manter o Premium', en: 'Keep Premium' },
  cancelling: { pt: 'Cancelando…', en: 'Canceling…' },
  cancelError: {
    pt: 'Não deu para cancelar agora. Tente de novo em instantes.',
    en: 'Could not cancel right now. Try again in a moment.',
  },

  // Volta da página de pagamento (#premium-ok / #premium-cancelado)
  checkingTitle: { pt: 'Confirmando o pagamento…', en: 'Confirming the payment…' },
  checkingText: { pt: 'Isso leva só alguns segundos.', en: 'This only takes a few seconds.' },
  welcomeTitle: { pt: 'Bem-vindo ao Premium!', en: 'Welcome to Premium!' },
  nextCharge: { pt: 'A próxima cobrança é em {date}.', en: 'The next charge is on {date}.' },
  start: { pt: 'Começar', en: 'Get started' },
  pendingTitle: { pt: 'Pagamento em confirmação', en: 'Payment being confirmed' },
  pendingText: {
    pt: 'O pagamento ainda está sendo confirmado. Quando terminar, o Premium liga sozinho. Você pode seguir usando o Paggo.',
    en: 'The payment is still being confirmed. When it finishes, Premium turns on by itself. You can keep using Paggo.',
  },
  gotIt: { pt: 'Entendi', en: 'Got it' },
  notDoneTitle: { pt: 'Pagamento não concluído', en: 'Payment not completed' },
  notDoneText: {
    pt: 'Nada mudou na sua conta. Quando quiser, é só assinar de novo.',
    en: 'Nothing changed in your account. Whenever you want, just subscribe again.',
  },
} satisfies Messages;
