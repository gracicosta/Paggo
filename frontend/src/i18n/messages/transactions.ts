import type { Messages } from '..';

/** Partes comuns das três abas de Transações. */
export const txCommonMsg = {
  tabsLabel: { pt: 'Visão de Transações', en: 'Transactions view' },
  tabEntries: { pt: 'Lançamentos', en: 'Entries' },
  tabLimits: { pt: 'Limites do mês', en: "This month's limits" },
  tabBills: { pt: 'Boletos e assinaturas', en: 'Bills and subscriptions' },
  fontSize: { pt: 'Tamanho da letra', en: 'Text size' },
  fontSizeColon: { pt: 'Tamanho da letra:', en: 'Text size:' },
  fontDown: { pt: 'Diminuir letra', en: 'Smaller text' },
  fontUp: { pt: 'Aumentar letra', en: 'Bigger text' },
  cancel: { pt: 'Cancelar', en: 'Cancel' },
  edit: { pt: 'Editar', en: 'Edit' },
  editItem: { pt: 'Editar {name}', en: 'Edit {name}' },
  delete: { pt: 'Excluir', en: 'Delete' },
  deleteItem: { pt: 'Excluir {name}', en: 'Delete {name}' },
  undo: { pt: 'Desfazer', en: 'Undo' },
  closeNotice: { pt: 'Fechar aviso', en: 'Close notice' },
  keep: { pt: 'Não, manter', en: 'No, keep it' },
  remove: { pt: 'Remover', en: 'Remove' },
  paggoTip: { pt: 'Dica do Paggo', en: 'Paggo tip' },
  perMonth: { pt: '{value} por mês', en: '{value} a month' },
  perYear: { pt: '{value} por ano', en: '{value} a year' },
} satisfies Messages;

/** Aba Lançamentos, registro rápido e janelas de transação. */
export const txMsg = {
  title: { pt: 'Transações', en: 'Transactions' },
  subtitle: { pt: 'Tudo que entrou e saiu em {month}, organizado por dia.', en: 'Everything that came in and went out in {month}, by day.' },

  // Menu "⋮" e botões
  moreOptions: { pt: 'Mais opções: baixar ou importar lançamentos', en: 'More options: download or import entries' },
  moreMenu: { pt: 'Mais opções', en: 'More options' },
  download: { pt: 'Baixar lançamentos do mês', en: "Download this month's entries" },
  importBank: { pt: 'Importar extrato do banco', en: 'Import a bank statement' },
  newIncome: { pt: 'Nova receita', en: 'New income' },
  newExpense: { pt: 'Nova despesa', en: 'New expense' },
  exportTitle: { pt: 'Baixar CSV das transações', en: 'Download the transactions as CSV' },
  export: { pt: 'Exportar', en: 'Export' },
  importTitle: { pt: 'Importar extrato OFX ou CSV do banco', en: 'Import an OFX or CSV bank statement' },
  import: { pt: 'Importar', en: 'Import' },
  statementFile: { pt: 'Arquivo de extrato', en: 'Statement file' },

  // Avisos
  demoReadOnly: {
    pt: 'A conta de demonstração é somente leitura — crie uma conta sua para importar extratos.',
    en: 'The demo account is read-only — create your own account to import statements.',
  },
  importedRange: { pt: '{n} transações importadas de {from} a {to} — navegue pelos meses no topo.', en: '{n} transactions imported from {from} to {to} — browse the months at the top.' },
  importedMonth: { pt: '{n} transações importadas em {month} — navegue pelos meses no topo.', en: '{n} transactions imported in {month} — browse the months at the top.' },
  importFailed: { pt: 'Não consegui ler esse extrato.', en: "I couldn't read that statement." },
  saved: { pt: 'Alterações salvas.', en: 'Changes saved.' },
  incomeSaved: { pt: 'Receita de {value} salva.', en: 'Income of {value} saved.' },
  expenseSaved: { pt: 'Despesa de {value} salva.', en: 'Expense of {value} saved.' },
  deleted: { pt: '"{name}" foi excluída.', en: '"{name}" was deleted.' },
  restored: { pt: 'Transação de volta.', en: 'Transaction restored.' },

  // Resumo
  summaryOf: { pt: 'Resumo de {month}', en: '{month} summary' },
  impulse: { pt: 'Gasto por impulso', en: 'Impulse spending' },
  onePurchase: { pt: '1 compra', en: '1 purchase' },
  purchases: { pt: '{n} compras', en: '{n} purchases' },
  inMonth: { pt: 'no mês.', en: 'this month.' },
  shareOfOut: { pt: 'É {pct} de tudo que saiu.', en: "That's {pct} of all money out." },
  couldPay: { pt: 'Dava para pagar {n} {months} de {name}.', en: 'That could pay {n} {months} of {name}.' },
  monthOne: { pt: 'mês', en: 'month' },
  monthMany: { pt: 'meses', en: 'months' },
  noImpulse: { pt: 'Nenhuma compra por impulso neste mês. Boa!', en: 'No impulse purchases this month. Nice!' },

  // Lista
  list: { pt: 'Lista de transações', en: 'Transactions list' },
  foundOne: { pt: '1 transação encontrada', en: '1 transaction found' },
  found: { pt: '{n} transações encontradas', en: '{n} transactions found' },
  nothingFound: { pt: 'Nada encontrado com esses filtros.', en: 'Nothing found with these filters.' },
  clearFilters: { pt: 'Limpar filtros', en: 'Clear filters' },
  noneIn: { pt: 'Nenhuma transação em {month}.', en: 'No transactions in {month}.' },
  otherMonth: { pt: 'Escolha outro mês no topo ou registre a primeira.', en: 'Choose another month at the top or add the first one.' },
  emptyHint: {
    pt: 'Quando você anotar um gasto ou uma receita, ele aparece aqui. Nada é lançado sozinho.',
    en: 'When you add an expense or an income, it shows up here. Nothing is added on its own.',
  },
  older: { pt: 'Ver transações mais antigas', en: 'See older transactions' },

  // Coluna da direita
  quick: { pt: 'Registro rápido', en: 'Quick entry' },
  threeTaps: { pt: '3 toques', en: '3 taps' },
  where: { pt: 'Para onde foi o dinheiro', en: 'Where the money went' },
  whereEmpty: { pt: 'Quando você registrar despesas, o gráfico aparece aqui.', en: 'When you add expenses, the chart shows up here.' },
  otherSlice: { pt: 'Outras', en: 'Other' },
  donut: { pt: 'Saiu {value} no mês', en: '{value} went out this month' },
  donutCenter: { pt: 'Saiu', en: 'Out' },

  // Botão do celular e janelas
  fab: { pt: 'Novo lançamento', en: 'New entry' },
  editTx: { pt: 'Editar transação', en: 'Edit transaction' },
  deleteThis: { pt: 'Excluir esta transação', en: 'Delete this transaction' },
  deleteTitle: { pt: 'Excluir esta transação?', en: 'Delete this transaction?' },
  deleteNote: { pt: 'O saldo e os gráficos do mês vão ser atualizados.', en: "This month's balance and charts will be updated." },

  // Linha da lista
  rowIn: { pt: '{name}, entrou {value}. Abrir para editar', en: '{name}, {value} in. Open to edit' },
  rowOut: { pt: '{name}, saiu {value}. Abrir para editar', en: '{name}, {value} out. Open to edit' },
  impulseTag: { pt: '⚡ Impulso', en: '⚡ Impulse' },

  // Filtros
  show: { pt: 'Mostrar', en: 'Show' },
  kindAll: { pt: 'Todas', en: 'All' },
  kindIncome: { pt: 'Receitas', en: 'Income' },
  kindExpense: { pt: 'Despesas', en: 'Expenses' },
  search: { pt: 'Buscar transação', en: 'Search transactions' },
  searchPlaceholder: { pt: 'Buscar por nome, valor ou categoria', en: 'Search by name, amount or category' },
  filterCategory: { pt: 'Filtrar por categoria', en: 'Filter by category' },
  allCategories: { pt: 'Todas as categorias', en: 'All categories' },
  onlyImpulse: { pt: 'Só impulso', en: 'Impulse only' },

  // Formulário
  kindLabel: { pt: 'Tipo de transação', en: 'Transaction type' },
  income: { pt: '+ Receita', en: '+ Income' },
  expense: { pt: '− Despesa', en: '− Expense' },
  howMuch: { pt: '1 · Quanto foi?', en: '1 · How much?' },
  onWhat: { pt: '2 · Em quê?', en: '2 · What for?' },
  autoSuggestion: { pt: '(sugestão automática)', en: '(automatic suggestion)' },
  amountError: { pt: 'Digite um valor maior que zero.', en: 'Enter an amount greater than zero.' },
  categoryError: { pt: 'Escolha uma categoria.', en: 'Choose a category.' },
  description: { pt: 'Descrição', en: 'Description' },
  descriptionPlaceholder: { pt: 'Descrição (opcional)', en: 'Description (optional)' },
  merchantTitle: { pt: 'Descobrir o comerciante na web (Firecrawl)', en: 'Find the merchant on the web (Firecrawl)' },
  searching: { pt: 'Buscando…', en: 'Searching…' },
  identify: { pt: 'Identificar', en: 'Identify' },
  officialSite: { pt: 'site oficial', en: 'official site' },
  merchantNotFound: { pt: 'Comerciante não identificado.', en: 'Merchant not found.' },
  howReceived: { pt: 'Como recebeu?', en: 'How did you receive it?' },
  howPaid: { pt: 'Como pagou?', en: 'How did you pay?' },
  whichAccount: { pt: 'Em qual conta?', en: 'Which account?' },
  repeat: { pt: 'Repetir todo mês', en: 'Repeat every month' },
  repeatHint: { pt: 'Conta fixa? O Paggo lança sozinho nos próximos meses', en: 'A fixed bill? Paggo adds it on its own in the coming months' },
  wasImpulse: { pt: 'Foi por impulso?', en: 'Was it an impulse buy?' },
  impulseHint: { pt: 'Ajuda a ver quanto sai sem planejar', en: 'Helps you see how much goes out unplanned' },
  saveQuickIncome: { pt: '3 · Salvar receita', en: '3 · Save income' },
  saveQuickExpense: { pt: '3 · Salvar despesa', en: '3 · Save expense' },
  saveIncome: { pt: 'Salvar receita', en: 'Save income' },
  saveExpense: { pt: 'Salvar despesa', en: 'Save expense' },
  saveChanges: { pt: 'Salvar alterações', en: 'Save changes' },

  // Aviso de limite no cartão "Para onde foi o dinheiro"
  over: { pt: 'Estourou', en: 'Over' },
  attention: { pt: 'Atenção', en: 'Heads up' },
  ofLimit: { pt: 'do limite de <b>{name}</b>.', en: 'of the <b>{name}</b> limit.' },
  leftUntilEnd: { pt: 'Faltam {value} até o fim do mês.', en: '{value} left until the end of the month.' },
  limitGone: { pt: 'O limite do mês acabou.', en: "This month's limit is used up." },
  overBy: { pt: 'Passou {value} do combinado.', en: '{value} over the plan.' },
} satisfies Messages;

/** Aba Limites do mês. */
export const limitsMsg = {
  title: { pt: 'Limites por categoria', en: 'Limits by category' },
  subtitle: {
    pt: 'Quanto você combinou gastar em cada coisa em {month}, e quanto já foi.',
    en: 'How much you planned to spend on each thing in {month}, and how much is gone.',
  },
  newLimit: { pt: 'Novo limite', en: 'New limit' },
  editLimit: { pt: 'Editar limite', en: 'Edit limit' },
  planLimit: {
    pt: 'No plano grátis são limites em até {n} categorias. Remova um limite ou conheça o Premium ({price}/mês).',
    en: 'The free plan allows limits on up to {n} categories. Remove one or check out Premium ({price}/month).',
  },
  created: { pt: 'Limite de {name} criado: {value} por mês.', en: '{name} limit created: {value} a month.' },
  savedMsg: { pt: 'Limite de {name} salvo: {value} por mês.', en: '{name} limit saved: {value} a month.' },
  removed: { pt: 'Limite de {name} removido.', en: '{name} limit removed.' },
  moved: { pt: '{value} foram de {from} para {to}.', en: '{value} moved from {from} to {to}.' },

  // Resumo
  summaryOf: { pt: 'Resumo dos limites de {month}', en: '{month} limits summary' },
  used: { pt: 'Usado do total', en: 'Used of total' },
  usedPct: { pt: '{pct}% de {value}', en: '{pct}% of {value}' },
  lastDay: { pt: 'último dia', en: 'last day' },
  daysLeft: { pt: 'faltam {n} dias', en: '{n} days left' },
  canSpend: { pt: 'Ainda dá para gastar', en: 'Still available' },
  perDayApprox: { pt: '≈ {value} por dia', en: '≈ {value} a day' },
  leftIn: { pt: 'Sobrou em {month}', en: 'Left over in {month}' },
  near: { pt: 'Perto do limite', en: 'Near the limit' },
  oneCategory: { pt: '1 categoria', en: '1 category' },
  categories: { pt: '{n} categorias', en: '{n} categories' },
  passed80: { pt: 'Passaram de 80%', en: 'Over 80%' },
  none80: { pt: 'Nenhuma passou de 80%', en: 'None over 80%' },
  over: { pt: 'Estourou', en: 'Over the limit' },
  above: { pt: '{value} acima', en: '{value} over' },
  andMore: { pt: 'e mais {n}', en: 'and {n} more' },
  noneOver: { pt: 'Nenhuma. Boa!', en: 'None. Nice!' },

  // Lista
  yourLimits: { pt: 'Seus limites de {month}', en: 'Your {month} limits' },
  filterAll: { pt: 'Todos', en: 'All' },
  filterWarn: { pt: 'Em alerta', en: 'Heads up' },
  filterOver: { pt: 'Estourados', en: 'Over' },
  barColors: { pt: 'Cores das barras', en: 'Bar colors' },
  upTo79: { pt: 'Até 79%', en: 'Up to 79%' },
  from80: { pt: '80% a 100%', en: '80% to 100%' },
  pastLimit: { pt: 'Passou do limite', en: 'Over the limit' },
  emptyWarn: { pt: 'Nenhuma categoria entre 80% e 100% do limite.', en: 'No category between 80% and 100% of its limit.' },
  emptyOver: { pt: 'Nenhuma categoria estourou o limite. Boa!', en: 'No category went over its limit. Nice!' },
  emptyNone: { pt: 'Você ainda não tem limites. Crie o primeiro no botão abaixo.', en: "You don't have limits yet. Create the first one with the button below." },
  createOther: { pt: 'Criar limite para outra categoria', en: 'Create a limit for another category' },
  freePlan: {
    pt: 'Plano grátis: limites em até {n} categorias. Para criar outro, remova um limite ou conheça o Premium ({price}/mês).',
    en: 'Free plan: limits on up to {n} categories. To create another, remove one or check out Premium ({price}/month).',
  },
  twoTaps: { pt: '2 toques', en: '2 taps' },
  pickHint: { pt: 'Escolha uma categoria que ainda não tem limite e diga o valor.', en: "Choose a category that doesn't have a limit yet and enter the amount." },
  pickCategory: { pt: 'Escolha a categoria:', en: 'Choose the category:' },
  pickCategoryGroup: { pt: 'Escolha a categoria', en: 'Choose the category' },
  allHaveLimit: {
    pt: 'Todas as categorias já têm limite. Para mudar um valor, toque na categoria na lista.',
    en: 'Every category already has a limit. To change an amount, tap the category in the list.',
  },

  // Linha
  statusOk: { pt: 'Tranquilo', en: 'On track' },
  statusWarn: { pt: 'Atenção', en: 'Heads up' },
  statusBad: { pt: 'Estourou', en: 'Over' },
  rowLabel: { pt: '{name}: {spent} de {limit}, {pct}%, {status}. Editar limite', en: '{name}: {spent} of {limit}, {pct}%, {status}. Edit limit' },
  spentOf: { pt: '<b>{spent}</b> de <a>{limit}</a>', en: '<b>{spent}</b> of <a>{limit}</a>' },
  noteOver: {
    pt: 'Passou <b>{value}</b> do limite. Segure os gastos de {name} até o mês virar.',
    en: '<b>{value}</b> over the limit. Hold back on {name} until the month ends.',
  },
  noteGone: { pt: 'O limite deste mês acabou.', en: "This month's limit is used up." },
  notePerDay: {
    pt: 'Faltam <b>{value}</b>, dá uns <b>{perDay} por dia</b> até o fim do mês.',
    en: '<b>{value}</b> left, about <b>{perDay} a day</b> until the end of the month.',
  },
  noteLeft: { pt: 'Faltam <b>{value}</b>.', en: '<b>{value}</b> left.' },
  noteOk: { pt: ' Tudo certo por aqui.', en: ' All good here.' },

  // Editor
  limitError: { pt: 'Digite um limite maior que zero.', en: 'Enter a limit greater than zero.' },
  usedOf: { pt: 'Usou {spent} de {limit} ({pct})', en: 'Used {spent} of {limit} ({pct})' },
  spentThisMonth: { pt: 'Já saiu {value} neste mês', en: '{value} spent this month' },
  noSpending: { pt: 'Ainda sem gastos neste mês', en: 'No spending this month yet' },
  minus: { pt: 'Diminuir {n} reais', en: 'Decrease by {n} reais' },
  plus: { pt: 'Aumentar {n} reais', en: 'Increase by {n} reais' },
  perMonthLabel: { pt: 'Limite por mês', en: 'Limit per month' },
  quickValues: { pt: 'Valores rápidos', en: 'Quick amounts' },
  average: {
    pt: 'Nos últimos 3 meses você gastou em média <b>{avg}</b> com {name}. <b>{suggestion}</b> é um limite que dá para cumprir.',
    en: 'Over the last 3 months you spent <b>{avg}</b> on average on {name}. <b>{suggestion}</b> is a limit you can stick to.',
  },
  noHistory: {
    pt: 'Ainda não há gastos de {name} nos últimos meses. Comece com um valor pequeno e ajuste depois.',
    en: 'No {name} spending in recent months yet. Start with a small amount and adjust later.',
  },
  saveLimit: { pt: 'Salvar limite', en: 'Save limit' },
  createLimit: { pt: 'Criar limite', en: 'Create limit' },

  // Dica
  tipMove: {
    pt: '<b>{over}</b> passou <b>{value}</b> do combinado. Que tal tirar esses {value} de <b>{from}</b>, que ainda tem <b>{left} sobrando</b>? Assim o mês fecha no azul.',
    en: '<b>{over}</b> went <b>{value}</b> over the plan. How about taking that {value} from <b>{from}</b>, which still has <b>{left} left</b>? That way the month ends in the black.',
  },
  tipOver: {
    pt: '<b>{over}</b> passou <b>{value}</b> do combinado e nenhuma outra categoria tem sobra para cobrir. Segure os gastos de {name} até o mês virar.',
    en: '<b>{over}</b> went <b>{value}</b> over the plan and no other category has money left to cover it. Hold back on {name} until the month ends.',
  },
  tipGone: {
    pt: 'O limite de <b>{name}</b> deste mês acabou. Se precisar gastar mais, aumente o limite ou tire o valor de outra categoria que esteja sobrando.',
    en: "This month's <b>{name}</b> limit is used up. If you need to spend more, raise the limit or take the amount from another category with money left.",
  },
  tipWarn: { pt: '<b>{name}</b> já usou <b>{pct}%</b> do limite.', en: '<b>{name}</b> has already used <b>{pct}%</b> of its limit.' },
  tipPerDay: {
    pt: 'Gastando até <b>{value} por dia</b>, você chega no fim do mês sem estourar.',
    en: 'Spending up to <b>{value} a day</b>, you reach the end of the month without going over.',
  },
  tipOk: {
    pt: 'Todas as categorias estão dentro do combinado. Se sobrar no fim do mês, que tal guardar no cofrinho?',
    en: 'Every category is within the plan. If there is money left at the end of the month, how about saving it in a piggy bank?',
  },
  tipStart: {
    pt: 'Comece criando um limite para a categoria em que você mais gasta. O Paggo avisa quando chegar perto.',
    en: 'Start by creating a limit for the category you spend the most on. Paggo lets you know when you get close.',
  },
  moveBtn: { pt: 'Mover {value} de {from} para {to}', en: 'Move {value} from {from} to {to}' },
} satisfies Messages;

/** Aba Boletos e assinaturas. */
export const billsMsg = {
  title: { pt: 'Boletos e assinaturas', en: 'Bills and subscriptions' },
  subtitle: {
    pt: 'As contas que chegam todo mês e o que é cobrado direto no cartão.',
    en: 'The bills that come every month and what is charged straight to your card.',
  },
  newSub: { pt: 'Nova assinatura', en: 'New subscription' },
  newBill: { pt: 'Novo boleto', en: 'New bill' },
  editBill: { pt: 'Editar boleto', en: 'Edit bill' },
  editSub: { pt: 'Editar assinatura', en: 'Edit subscription' },

  // Avisos
  subsLimit: {
    pt: 'No plano grátis são até {n} assinaturas. Remova uma ou conheça o Premium ({price}/mês).',
    en: 'The free plan allows up to {n} subscriptions. Remove one or check out Premium ({price}/month).',
  },
  paidNote: { pt: 'Pagamento anotado: {name}. A despesa entrou em Lançamentos.', en: 'Payment noted: {name}. The expense was added to Entries.' },
  billSaved: { pt: 'Boleto salvo: {name}.', en: 'Bill saved: {name}.' },
  billAdded: { pt: 'Boleto adicionado: {name}, todo dia {day}.', en: 'Bill added: {name}, every month on the {day}.' },
  billRemoved: { pt: 'Boleto removido: {name}.', en: 'Bill removed: {name}.' },
  subSaved: { pt: 'Assinatura salva: {name}.', en: 'Subscription saved: {name}.' },
  subAdded: { pt: 'Assinatura adicionada: {name}.', en: 'Subscription added: {name}.' },
  subRemoved: { pt: 'Assinatura removida: {name}.', en: 'Subscription removed: {name}.' },

  // Dica
  tipEmpty: {
    pt: 'Cadastre as contas que chegam todo mês, como luz, água e aluguel. O Paggo mostra quando cada uma vence e avisa no sino.',
    en: 'Add the bills that come every month, like power, water and rent. Paggo shows when each one is due and reminds you on the bell.',
  },
  tipPast: {
    pt: 'Você está vendo um mês que já passou. Para marcar boletos como pagos, escolha o mês de hoje no seletor lá em cima.',
    en: 'You are looking at a past month. To mark bills as paid, choose the current month in the selector at the top.',
  },
  tipFuture: {
    pt: 'Em {month} chegam <b>{value}</b> em boletos. Separe esse valor assim que o salário cair.',
    en: 'In {month}, <b>{value}</b> in bills are coming. Set that money aside as soon as you get paid.',
  },
  tipLateOne: { pt: '<b>{name}</b> venceu há {days}.', en: '<b>{name}</b> has been overdue for {days}.' },
  tipLateMany: { pt: '<b>{n} boletos</b> já venceram.', en: '<b>{n} bills</b> are overdue.' },
  tipLateAdvice: {
    pt: 'Quanto antes pagar, menos juros vêm na próxima conta. Já pagou? Toque em <b>Já paguei</b> e ele sai da lista.',
    en: "The sooner you pay, the less interest on the next bill. Already paid? Tap <b>I've paid</b> and it leaves the list.",
  },
  tipSoon: {
    pt: 'Nos próximos dias ainda saem <b>{value}</b>. Deixe esse dinheiro separado para não faltar.',
    en: 'In the next few days, <b>{value}</b> more goes out. Keep that money aside so you are not short.',
  },
  tipLeft: {
    pt: 'Até o fim de {month} ainda saem <b>{value}</b> em boletos. Deixe esse dinheiro separado para não faltar.',
    en: 'By the end of {month}, <b>{value}</b> in bills still goes out. Keep that money aside so you are not short.',
  },
  tipSave: {
    pt: 'E dá para economizar <b>{value} por mês</b> trocando o plano de {name}.',
    en: 'And you can save <b>{value} a month</b> by switching your {name} plan.',
  },
  tipAllPaid: { pt: 'Todos os boletos de {month} estão pagos. Muito bem!', en: 'All {month} bills are paid. Well done!' },
  tipSubsYear: {
    pt: 'Suas assinaturas somam <b>{value} por ano</b>. Vale ver se usa todas.',
    en: 'Your subscriptions add up to <b>{value} a year</b>. Worth checking that you use them all.',
  },

  // Resumo
  summaryOf: { pt: 'Resumo dos boletos de {month}', en: '{month} bills summary' },
  stillToPay: { pt: 'Ainda falta pagar em {month}', en: 'Still to pay in {month}' },
  paidOf: { pt: 'Já pagou {paid} de {total}', en: 'Paid {paid} of {total}' },
  billsOf: { pt: 'Boletos de {month}', en: '{month} bills' },
  oneBill: { pt: '1 boleto', en: '1 bill' },
  bills: { pt: '{n} boletos', en: '{n} bills' },
  late: { pt: 'Venceu e não foi pago', en: 'Overdue and unpaid' },
  andMore: { pt: 'e mais {n}', en: 'and {n} more' },
  noneLate: { pt: 'Nenhum atrasado. Boa!', en: 'None overdue. Nice!' },
  soon: { pt: 'Vence nos próximos 7 dias', en: 'Due in the next 7 days' },
  soonTotal: { pt: '{value} no total', en: '{value} in total' },
  nothingSoon: { pt: 'Nada vencendo agora', en: 'Nothing due right now' },
  subsPerMonth: { pt: 'Assinaturas por mês', en: 'Subscriptions per month' },

  // Lista
  yourBills: { pt: 'Seus boletos de {month}', en: 'Your {month} bills' },
  filterAll: { pt: 'Todos', en: 'All' },
  filterOpen: { pt: 'Para pagar', en: 'To pay' },
  filterPaid: { pt: 'Pagos', en: 'Paid' },
  groupAttention: { pt: 'Precisa de atenção', en: 'Needs attention' },
  groupNext: { pt: 'Próximos dias', en: 'Coming up' },
  groupPaid: { pt: 'Já pagos', en: 'Already paid' },
  groupClosed: { pt: 'Boletos do mês', en: "This month's bills" },
  nonePaid: { pt: 'Nenhum boleto pago ainda neste mês.', en: 'No bills paid yet this month.' },
  allPaid: { pt: 'Nada para pagar. Todos os boletos do mês estão pagos!', en: "Nothing to pay. All of this month's bills are paid!" },
  addAnother: { pt: 'Adicionar outro boleto', en: 'Add another bill' },
  addFirst: { pt: 'Adicionar o primeiro boleto', en: 'Add your first bill' },
  addHint: {
    pt: 'Escreva o nome, o valor e o dia em que vence. O Paggo lembra você todo mês.',
    en: 'Enter the name, the amount and the due day. Paggo reminds you every month.',
  },

  // Selo e linha
  statePaid: { pt: 'Pago', en: 'Paid' },
  stateLateOne: { pt: 'Venceu há 1 dia', en: '1 day overdue' },
  stateLate: { pt: 'Venceu há {n} dias', en: '{n} days overdue' },
  stateToday: { pt: 'Vence hoje', en: 'Due today' },
  stateTomorrow: { pt: 'Vence amanhã', en: 'Due tomorrow' },
  stateIn: { pt: 'Vence em {n} dias', en: 'Due in {n} days' },
  stateClosed: { pt: 'Mês encerrado', en: 'Month closed' },
  stateDay: { pt: 'Vence dia {day}', en: 'Due on the {day}' },
  whenToday: { pt: 'Vence hoje, {date}', en: 'Due today, {date}' },
  whenWas: { pt: 'Venceu dia {date}', en: 'Was due {date}' },
  whenIs: { pt: 'Vence dia {date}', en: 'Due {date}' },
  iPaid: { pt: 'Já paguei', en: "I've paid" },
  iPaidLabel: { pt: 'Já paguei {name}', en: "I've paid {name}" },
  dayOne: { pt: '1 dia', en: '1 day' },
  days: { pt: '{n} dias', en: '{n} days' },

  // Calendário
  calendarOf: { pt: 'Calendário de {month}', en: '{month} calendar' },
  todayIs: { pt: 'Hoje é dia {day}', en: 'Today is the {day}' },
  calDay: { pt: 'Dia {day}: {names} ({marks})', en: 'Day {day}: {names} ({marks})' },
  markLate: { pt: 'vencido', en: 'overdue' },
  markOpen: { pt: 'para pagar', en: 'to pay' },
  markPaid: { pt: 'pago', en: 'paid' },
  markSub: { pt: 'assinatura', en: 'subscription' },
  legend: { pt: 'O que cada cor quer dizer', en: 'What each color means' },
  legendLate: { pt: 'Vencido', en: 'Overdue' },
  legendOpen: { pt: 'Para pagar', en: 'To pay' },
  legendPaid: { pt: 'Pago', en: 'Paid' },
  legendSub: { pt: 'Assinatura', en: 'Subscription' },
  bellNote: {
    pt: 'O sino lá em cima avisa quando um boleto vence em até {n} dias ou já venceu.',
    en: 'The bell at the top lets you know when a bill is due within {n} days or is overdue.',
  },

  // Assinaturas
  yourSubs: { pt: 'Suas assinaturas', en: 'Your subscriptions' },
  subsTotal: {
    pt: 'Cobradas todo mês no cartão. Juntas dão <b>{month} por mês</b>, ou <b>{year} por ano</b>.',
    en: 'Charged to your card every month. Together they come to <b>{month} a month</b>, or <b>{year} a year</b>.',
  },
  subsEmpty: { pt: 'Streaming, música, academia… tudo que cobra todo mês no cartão.', en: 'Streaming, music, gym… anything charged to your card every month.' },
  moreSubsPremium: { pt: 'Mais assinaturas no Premium', en: 'More subscriptions with Premium' },
  addSub: { pt: 'Adicionar assinatura', en: 'Add subscription' },
  subsFreeLimit: { pt: 'No plano grátis são até {n}. No Premium ({price}/mês), quantas quiser.', en: 'Up to {n} on the free plan. With Premium ({price}/month), as many as you like.' },
  subsAddHint: { pt: 'Streaming, academia, nuvem, jornal… tudo que cobra todo mês.', en: 'Streaming, gym, cloud, news… anything charged every month.' },
  subscription: { pt: 'Assinatura', en: 'Subscription' },
  otherService: { pt: 'Outro', en: 'Other' },
  perMonthWord: { pt: 'por mês', en: 'a month' },
  nextCharge: { pt: 'Próxima cobrança <b>{date}</b>', en: 'Next charge <b>{date}</b>' },
  perYear: { pt: '<b>{value}</b> por ano', en: '<b>{value}</b> a year' },
  cheaper: {
    pt: 'Tem um plano mais barato: <b>{plan}, {price}</b>. Trocando, sobram <b>{saves} por mês</b>.',
    en: 'There is a cheaper plan: <b>{plan}, {price}</b>. Switching leaves you <b>{saves} more a month</b>.',
  },
  rightPrice: { pt: '<b>Preço certo.</b> Você já paga o plano mais barato.', en: '<b>Right price.</b> You already pay for the cheapest plan.' },

  // Formulários
  billNameError: { pt: 'Escreva o nome do boleto. Ex.: Conta de luz.', en: 'Enter the bill name. E.g. Electricity.' },
  billValueError: { pt: 'Diga o valor do boleto.', en: 'Enter the bill amount.' },
  billName: { pt: 'Nome do boleto', en: 'Bill name' },
  billNamePlaceholder: { pt: 'Ex.: Conta de luz', en: 'E.g. Electricity' },
  value: { pt: 'Valor', en: 'Amount' },
  dueDay: { pt: 'Dia que vence', en: 'Due day' },
  category: { pt: 'Categoria', en: 'Category' },
  removeBill: { pt: 'Remover <b>{name}</b>? Ele some da lista de todos os meses.', en: 'Remove <b>{name}</b>? It disappears from every month.' },
  yesRemove: { pt: 'Sim, remover', en: 'Yes, remove' },
  saveBill: { pt: 'Salvar boleto', en: 'Save bill' },
  addBill: { pt: 'Adicionar boleto', en: 'Add bill' },
  subNameError: { pt: 'Escreva o nome. Ex.: Netflix Padrão.', en: 'Enter the name. E.g. Netflix Standard.' },
  subValueError: { pt: 'Diga quanto é cobrado por mês.', en: 'Enter how much is charged a month.' },
  whichService: { pt: 'Qual serviço?', en: 'Which service?' },
  officialPlans: { pt: 'Planos e preços oficiais (toque para usar)', en: 'Official plans and prices (tap to use)' },
  name: { pt: 'Nome', en: 'Name' },
  subNamePlaceholder: { pt: 'Ex.: Netflix Padrão', en: 'E.g. Netflix Standard' },
  valuePerMonth: { pt: 'Valor por mês', en: 'Amount per month' },
  chargeDay: { pt: 'Dia da cobrança', en: 'Charge day' },
  removeSub: {
    pt: 'Remover <b>{name}</b> da lista? Isso não cancela a assinatura no serviço, só tira do Paggo.',
    en: "Remove <b>{name}</b> from the list? This doesn't cancel the subscription with the service, it only removes it from Paggo.",
  },
  saveSub: { pt: 'Salvar assinatura', en: 'Save subscription' },
  addSubBtn: { pt: 'Adicionar assinatura', en: 'Add subscription' },

  // Campo do dia
  dayBefore: { pt: 'Um dia antes', en: 'One day earlier' },
  dayAfter: { pt: 'Um dia depois', en: 'One day later' },
  everyMonth: { pt: 'Todo mês, no dia {day}', en: 'Every month, on the {day}' },
} satisfies Messages;
