import type { Messages } from '..';

/** Tela Início (Dashboard) e os cartões de resumo usados também em Transações. */
export const dashMsg = {
  // Saudação
  morning: { pt: 'Bom dia', en: 'Good morning' },
  afternoon: { pt: 'Boa tarde', en: 'Good afternoon' },
  evening: { pt: 'Boa noite', en: 'Good evening' },
  hello: { pt: '{greeting}, {name}', en: '{greeting}, {name}' },
  subtitle: {
    pt: 'Sistema inteligente de análise financeira · {month}, num relance.',
    en: 'Smart money overview · {month} at a glance.',
  },

  // Alertas de limite
  seeLimits: { pt: 'Ver os limites do mês', en: "See this month's limits" },
  limitBlown: { pt: 'estourou o limite (Passou {value})', en: 'went over the limit ({value} over)' },
  limitWarn: { pt: 'passou de 80% do limite (Sobrou {value})', en: 'passed 80% of the limit ({value} left)' },
  moreCategory: { pt: '+{n} categoria', en: '+{n} category' },
  moreCategories: { pt: '+{n} categorias', en: '+{n} categories' },

  // Botões
  newTransaction: { pt: 'Nova transação', en: 'New transaction' },
  askPlan: { pt: 'Pedir plano à IA', en: 'Ask the AI for a plan' },

  // Saldo
  balance: { pt: 'Saldo do mês', en: 'Balance this month' },
  balanceTooltip: { pt: 'Saldo', en: 'Balance' },
  leftOfIncome: { pt: 'Sobrou {pct} da renda', en: '{pct} of income left' },
  premiumChartTitle: {
    pt: 'No Premium ({price}/mês) o gráfico mostra os últimos 12 meses',
    en: 'With Premium ({price}/month) the chart shows the last 12 months',
  },
  premiumChart: { pt: 'Ano todo no Premium', en: 'Full year with Premium' },

  // Taxa de economia
  savings: { pt: 'Taxa de economia', en: 'Savings rate' },
  savingsGoal: { pt: 'Meta: <b>{pct}</b>.', en: 'Goal: <b>{pct}</b>.' },
  savingsNegative: { pt: 'Saiu <bad>mais do que entrou</bad> neste mês.', en: '<bad>More went out than came in</bad> this month.' },
  savingsAbove: { pt: 'Você está <ok>acima da meta</ok>.', en: 'You are <ok>above the goal</ok>.' },
  savingsMissing: { pt: 'Faltam <warn>{pct}</warn> para chegar lá.', en: '<warn>{pct}</warn> to go.' },

  // Insight
  insightTag: { pt: 'INSIGHT DA IA', en: 'AI INSIGHT' },
  insightDeadline: {
    pt: 'Guardando <b>{value}</b> por mês, o cofrinho <b>{goal}</b> fica completo em <b>{when}</b>.',
    en: 'Saving <b>{value}</b> a month, your <b>{goal}</b> piggy bank will be full by <b>{when}</b>.',
  },
  insightNoDeadline: {
    pt: 'Se guardar <b>{value}</b> por mês, o cofrinho <b>{goal}</b> fica completo em <b>{when}</b>.',
    en: 'If you save <b>{value}</b> a month, your <b>{goal}</b> piggy bank will be full in <b>{when}</b>.',
  },
  oneMonth: { pt: '1 mês', en: '1 month' },
  months: { pt: '{n} meses', en: '{n} months' },
  allGoalsDone: {
    pt: 'Todos os seus cofrinhos estão completos. Que tal criar uma nova meta?',
    en: 'All your piggy banks are full. How about a new goal?',
  },
  sending: { pt: 'Enviando…', en: 'Sending…' },
  reminderSent: { pt: 'Lembrete enviado', en: 'Reminder sent' },
  createReminder: { pt: 'Criar lembrete', en: 'Create reminder' },
  reminderSentMsg: { pt: 'Lembrete enviado no seu WhatsApp!', en: 'Reminder sent to your WhatsApp!' },
  reminderError: { pt: 'Não consegui enviar o lembrete agora.', en: "I couldn't send the reminder right now." },

  // Limites
  limitsTitle: { pt: 'Limites por categoria', en: 'Limits by category' },
  seeAll: { pt: 'Ver todos', en: 'See all' },
  spentOf: { pt: '{spent} de {limit}', en: '{spent} of {limit}' },

  // Cofrinhos
  piggyTitle: { pt: 'Cofrinhos', en: 'Piggy banks' },
  newGoal: { pt: 'Nova meta', en: 'New goal' },
  savedOf: { pt: '{saved} de {target}', en: '{saved} of {target}' },
  newPiggy: { pt: 'Criar novo cofrinho', en: 'Create a new piggy bank' },
  morePiggiesPremium: { pt: 'Mais cofrinhos no Premium', en: 'More piggy banks with Premium' },
  piggyExamples: { pt: 'Ex.: carro, curso, casamento', en: 'E.g. car, course, wedding' },

  // Contas
  billsTitle: { pt: 'Contas do mês', en: "This month's bills" },
  seeAllBills: { pt: 'Ver todas', en: 'See all' },
  noBills: { pt: 'Nenhum boleto cadastrado.', en: 'No bills added yet.' },
  unmarkPaid: { pt: 'Desmarcar pagamento', en: 'Unmark as paid' },
  markPaid: { pt: 'Marcar como pago', en: 'Mark as paid' },
  paid: { pt: 'Pago', en: 'Paid' },
  pay: { pt: 'Pagar', en: 'Pay' },
  seeSubs: { pt: 'Ver as assinaturas', en: 'See subscriptions' },
  oneSub: { pt: '1 assinatura', en: '1 subscription' },
  subs: { pt: '{n} assinaturas', en: '{n} subscriptions' },
  perMonth: { pt: '{value}/mês', en: '{value}/month' },
  // Selo do boleto
  billPaid: { pt: 'Pago ✓', en: 'Paid ✓' },
  billLateOne: { pt: 'Vencido há 1 dia', en: '1 day overdue' },
  billLate: { pt: 'Vencido há {n} dias', en: '{n} days overdue' },
  billToday: { pt: 'Vence hoje', en: 'Due today' },
  billInOne: { pt: 'Vence em 1 dia', en: 'Due in 1 day' },
  billIn: { pt: 'Vence em {n} dias', en: 'Due in {n} days' },
  billDay: { pt: 'Vence dia {day}', en: 'Due on the {day}' },

  // Mercado
  market: { pt: 'Mercado hoje', en: 'Market today' },
  noQuotes: { pt: 'Cotações indisponíveis agora.', en: 'Exchange rates unavailable right now.' },
  news: { pt: 'NOTÍCIA', en: 'NEWS' },
  tip: { pt: 'DICA', en: 'TIP' },
  defaultTip: {
    pt: 'Revise as assinaturas a cada 3 meses: os preços sobem sem aviso.',
    en: 'Review your subscriptions every 3 months: prices go up without notice.',
  },

  // Confirmar e-mail
  verifyEmail: { pt: 'Confirme seu e-mail para proteger a conta.', en: 'Confirm your email to protect your account.' },
  verifySent: { pt: ' Link enviado — confira sua caixa de entrada.', en: ' Link sent — check your inbox.' },
  verifyBtn: { pt: 'Confirmar e-mail', en: 'Confirm email' },

  // Cartões de resumo (também em Transações)
  income: { pt: 'Entrou', en: 'Money in' },
  expense: { pt: 'Saiu', en: 'Money out' },
  oneIncome: { pt: '1 receita', en: '1 income' },
  incomes: { pt: '{n} receitas', en: '{n} incomes' },
  oneExpense: { pt: '1 despesa', en: '1 expense' },
  expenses: { pt: '{n} despesas', en: '{n} expenses' },
  sameAs: { pt: 'Igual a {month}', en: 'Same as {month}' },
  vs: { pt: '{value} vs {month}', en: '{value} vs {month}' },
  up: { pt: 'Subiu', en: 'Up' },
  down: { pt: 'Caiu', en: 'Down' },
  hintPartial: {
    pt: 'Comparado com {month} do dia 1 ao dia {day}, o mesmo período deste mês',
    en: 'Compared with {month} from the 1st to the {day}th, the same period as this month',
  },
  hintFull: { pt: 'Comparado com {month} inteiro', en: 'Compared with all of {month}' },
} satisfies Messages;

/** Cartão "Seu primeiro mês no Paggo" (#29). */
export const welcomeCardMsg = {
  kicker: { pt: 'Seu primeiro mês no Paggo', en: 'Your first month on Paggo' },
  title: { pt: 'Vamos começar pelo que já aconteceu em {month}', en: "Let's start with what already happened in {month}" },
  lead: {
    pt: 'O saldo só conta o que você confirmar. Nada é lançado sozinho.',
    en: 'Your balance only counts what you confirm. Nothing is added on its own.',
  },
  later: { pt: 'Fazer depois', en: 'Do it later' },
  salary: { pt: 'Salário de {month}', en: '{month} salary' },
  salaryPayday: {
    pt: 'Você disse que recebe no dia {day}. Já caiu na conta?',
    en: 'You said you get paid on the {day}. Has it arrived?',
  },
  salaryAsk: { pt: 'Já caiu na conta este mês?', en: 'Has it arrived this month?' },
  received: { pt: 'Recebi', en: 'I got it' },
  receivedLabel: { pt: 'Recebi o salário de {month}', en: 'I got my {month} salary' },
  notYet: { pt: 'Ainda não', en: 'Not yet' },
  notYetLabel: { pt: 'Ainda não recebi o salário', en: "I haven't been paid yet" },
  dueOneDay: { pt: 'Venceu no dia {day}. Já pagou?', en: 'Due on the {day}. Have you paid?' },
  dueManyOneDay: { pt: 'Venceram no dia {day}. Já pagou?', en: 'Due on the {day}. Have you paid?' },
  dueOneMonth: { pt: 'Venceu neste mês. Já pagou?', en: 'Due this month. Have you paid?' },
  dueManyMonth: { pt: 'Venceram neste mês. Já pagou?', en: 'Due this month. Have you paid?' },
  paid: { pt: 'Já paguei', en: "I've paid" },
  paidLabel: { pt: 'Já paguei {names}', en: "I've paid {names}" },
  oneByOne: { pt: 'Ver uma por uma', en: 'See one by one' },
  oneByOneLabel: { pt: 'Ver as contas uma por uma', en: 'See the bills one by one' },
  firstExpense: { pt: 'Anote um gasto de hoje', en: "Add one of today's expenses" },
  firstExpenseText: { pt: 'Mercado, ônibus, farmácia… Leva 3 toques.', en: 'Groceries, bus, pharmacy… It takes 3 taps.' },
  newTransaction: { pt: '+ Nova transação', en: '+ New transaction' },
  and: { pt: '{list} e {last}', en: '{list} and {last}' },
  andMore: { pt: '{list} e mais {n}', en: '{list} and {n} more' },
} satisfies Messages;
