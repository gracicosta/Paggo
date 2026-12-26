import type { Messages } from '..';

/** Tipos de meta (o id fica salvo; nome e frase seguem o idioma). */
export const goalTypeMsg = {
  viagem: { pt: 'Viagem', en: 'Trip' },
  reserva: { pt: 'Reserva de emergência', en: 'Emergency fund' },
  casa: { pt: 'Casa própria', en: 'Own home' },
  carro: { pt: 'Carro', en: 'Car' },
  estudos: { pt: 'Estudos', en: 'Studies' },
  casamento: { pt: 'Casamento', en: 'Wedding' },
  guardar: { pt: 'Guardar dinheiro', en: 'Save money' },
  outra: { pt: 'Outra', en: 'Other' },
  // Nomes curtos da grade "O que você quer conquistar?"
  casaShort: { pt: 'Imóvel', en: 'Home' },
  reservaShort: { pt: 'Reserva', en: 'Emergency' },
} satisfies Messages;

/** "você viaja em…" (vem antes do mês, em negrito). */
export const goalVerbMsg = {
  viagem: { pt: 'você viaja em', en: 'you travel in' },
  reserva: { pt: 'sua reserva fica pronta em', en: 'your fund is ready in' },
  casa: { pt: 'você junta a entrada em', en: 'you have the down payment in' },
  carro: { pt: 'você chega lá em', en: 'you get there in' },
  estudos: { pt: 'você começa a estudar em', en: 'you start studying in' },
  casamento: { pt: 'você chega lá em', en: 'you get there in' },
  guardar: { pt: 'você completa a meta em', en: 'you reach the goal in' },
  outra: { pt: 'você chega lá em', en: 'you get there in' },
} satisfies Messages;

/** Aba Metas. */
export const goalsMsg = {
  title: { pt: 'Suas metas', en: 'Your goals' },
  subtitle: { pt: 'Guarde um pouco por mês para realizar seus sonhos.', en: 'Save a little each month to make your dreams happen.' },
  newGoal: { pt: 'Criar nova meta', en: 'Create a new goal' },
  firstGoal: { pt: 'Criar minha primeira meta', en: 'Create my first goal' },

  // Avisos
  complete: { pt: 'Meta {name} completa! Parabéns!', en: '{name} goal complete! Congratulations!' },
  saved: { pt: 'Pronto! {value} guardados em {name}.', en: 'Done! {value} saved in {name}.' },
  withdrawn: { pt: 'Pronto! {value} tirados de {name}.', en: 'Done! {value} taken from {name}.' },
  created: { pt: 'Meta {name} criada. Agora é só guardar um pouco por mês!', en: '{name} goal created. Now just save a little each month!' },
  deleted: { pt: 'Meta {name} excluída.', en: '{name} goal deleted.' },

  // Resumo
  summary: { pt: 'Resumo das metas', en: 'Goals summary' },
  savedSoFar: { pt: 'Você já guardou <b>{value}</b>', en: "You've already saved <b>{value}</b>" },
  ofOne: { pt: 'de {value} somando sua meta', en: 'of {value} for your goal' },
  ofMany: { pt: 'de {value} somando suas {n} metas', en: 'of {value} across your {n} goals' },
  oneMonth: { pt: 'um mês', en: 'one month' },
  behind: { pt: 'Atenção: em {month} não entrou dinheiro na meta {name}.', en: 'Heads up: in {month} no money went into the {name} goal.' },
  missing: { pt: 'Em {month}, ainda faltam {value} para guardar o combinado do mês.', en: 'In {month}, {value} is still missing from the monthly plan.' },
  allSaved: { pt: 'Muito bem! O combinado de {month} já está guardado.', en: "Well done! {month}'s plan is already saved." },
  whenYouCan: { pt: 'Guarde quanto puder, quando puder.', en: 'Save what you can, when you can.' },

  // Listas
  inProgress: { pt: 'Metas em andamento', en: 'Goals in progress' },
  empty: { pt: 'Você ainda não tem nenhuma meta.', en: "You don't have any goals yet." },
  emptyHint: {
    pt: 'Que tal começar? Pode ser uma viagem, uma reserva para emergências ou a casa própria.',
    en: 'How about starting one? It can be a trip, an emergency fund or your own home.',
  },
  freeLimit: { pt: 'No plano grátis cabem {n} metas ao mesmo tempo.', en: 'The free plan allows {n} goals at a time.' },
  seePremium: { pt: 'Ver o Premium', en: 'See Premium' },
  done: { pt: 'Metas que você já conquistou', en: 'Goals you have reached' },

  // Cartão da meta
  reached: { pt: 'Você chegou lá! Parabéns.', en: 'You made it! Congratulations.' },
  noDate: { pt: 'Sem data para terminar. Guarde quanto puder, quando puder.', en: 'No end date. Save what you can, when you can.' },
  perMonth: { pt: 'Guarde {value} por mês.', en: 'Save {value} a month.' },
  perMonthUntil: { pt: 'Guarde {value} por mês até {month}.', en: 'Save {value} a month until {month}.' },
  statusBehind: { pt: 'Em {month} não guardou nada', en: 'Nothing saved in {month}' },
  statusOnTrack: { pt: 'Está em dia', en: 'On track' },
  statusStarting: { pt: 'Ainda sem dinheiro guardado', en: 'No money saved yet' },
  statusNoDate: { pt: 'Sem data para terminar', en: 'No end date' },
  of: { pt: 'de {value}', en: 'of {value}' },
  progressLabel: { pt: '{pct}% da meta {name}', en: '{pct}% of the {name} goal' },
  left: { pt: '· faltam {value}', en: '· {value} to go' },
  goalComplete: { pt: '· meta completa', en: '· goal complete' },
  deposit: { pt: 'Guardar dinheiro', en: 'Add money' },
  withdraw: { pt: 'Tirar dinheiro', en: 'Take money out' },
  deleteGoal: { pt: 'Excluir esta meta', en: 'Delete this goal' },

  // Concluídas
  savedAmount: { pt: '{value} guardados', en: '{value} saved' },
  completed: { pt: 'Concluída', en: 'Completed' },
  completedIn: { pt: 'Concluída em {month}', en: 'Completed in {month}' },

  // Excluir
  deleteTitle: { pt: 'Excluir esta meta?', en: 'Delete this goal?' },
  deleteNote: {
    pt: 'O cofrinho e o histórico de depósitos desta meta vão ser apagados.',
    en: "This goal's piggy bank and deposit history will be erased.",
  },

  // Guardar / tirar
  todayHas: { pt: 'Hoje a meta <b>{name}</b> tem <b>{value}</b>.', en: 'Today the <b>{name}</b> goal has <b>{value}</b>.' },
  howMuchSave: { pt: 'Quanto você quer guardar?', en: 'How much do you want to save?' },
  howMuchTake: { pt: 'Quanto você quer tirar?', en: 'How much do you want to take out?' },
  amountError: { pt: 'Digite um valor maior que zero.', en: 'Enter an amount greater than zero.' },
  tooMuch: { pt: 'Esta meta tem {value}. Dá para tirar até esse valor.', en: 'This goal has {value}. You can take out up to that amount.' },
  quickAmounts: { pt: 'Valores prontos', en: 'Quick amounts' },
  all: { pt: 'Tudo ({value})', en: 'All ({value})' },
  after: { pt: 'Depois disso, a meta fica com <b>{after}</b> de {target}.', en: 'After that, the goal will have <b>{after}</b> of {target}.' },
  overBalance: { pt: 'Esse valor é maior do que sobrou no mês ({value}).', en: 'This is more than what is left this month ({value}).' },
  saveValue: { pt: 'Guardar {value}', en: 'Save {value}' },
  takeValue: { pt: 'Tirar {value}', en: 'Take out {value}' },

  // Nova meta
  newTitle: { pt: 'Nova meta', en: 'New goal' },
  nameError: { pt: 'Dê um nome para a meta.', en: 'Give the goal a name.' },
  goalAmountError: { pt: 'Digite quanto você quer juntar.', en: 'Enter how much you want to save.' },
  what: { pt: '1 · O que você quer conquistar?', en: '1 · What do you want to achieve?' },
  goalType: { pt: 'Tipo de meta', en: 'Goal type' },
  name: { pt: 'Nome', en: 'Name' },
  namePlaceholder: { pt: 'Ex.: Viagem para Salvador', en: 'E.g. Trip to Salvador' },
  howMuch: { pt: '2 · Quanto você quer juntar?', en: '2 · How much do you want to save?' },
  howLong: { pt: '3 · Em quanto tempo?', en: '3 · How long?' },
  deadline: { pt: 'Prazo', en: 'Time frame' },
  months6: { pt: '6 meses', en: '6 months' },
  year1: { pt: '1 ano', en: '1 year' },
  months18: { pt: '18 meses', en: '18 months' },
  years2: { pt: '2 anos', en: '2 years' },
  years3: { pt: '3 anos', en: '3 years' },
  plan: {
    pt: 'Guardando **{value} por mês**, você chega lá em **{when}**.',
    en: 'Saving **{value} a month**, you get there by **{when}**.',
  },
  create: { pt: 'Criar meta', en: 'Create goal' },

  // Premium
  premiumTitle: { pt: 'Mais metas no Premium', en: 'More goals with Premium' },
  premiumText: {
    pt: 'No plano grátis cabem <b>{n} metas</b> ao mesmo tempo. Com o Premium ({price}/mês) você cria quantas quiser.',
    en: 'The free plan allows <b>{n} goals</b> at a time. With Premium ({price}/month) you can create as many as you like.',
  },
  premiumSoon: {
    pt: 'O pagamento do Premium ainda não está disponível neste protótipo.',
    en: 'Premium payment is not available yet in this prototype.',
  },
  gotIt: { pt: 'Entendi', en: 'Got it' },

  // Descrição das transações do cofrinho (o que fica salvo continua em português)
  piggyDeposit: { pt: 'Cofrinho: {name}', en: 'Piggy bank: {name}' },
  piggyWithdraw: { pt: 'Resgate do cofrinho: {name}', en: 'Piggy bank withdrawal: {name}' },
} satisfies Messages;

/** Aba Insights. */
export const insightsMsg = {
  title: { pt: 'Seu mês em resumo', en: 'Your month at a glance' },
  subtitle: { pt: 'O que o Paggo percebeu sobre o seu dinheiro em {month}.', en: 'What Paggo noticed about your money in {month}.' },
  summary: { pt: 'Resumo do mês', en: 'Month summary' },
  leftIn: { pt: 'Sobrou em {month}', en: 'Left over in {month}' },
  shortIn: { pt: 'Faltou em {month}', en: 'Short in {month}' },
  income: { pt: 'Entrou', en: 'Money in' },
  expense: { pt: 'Saiu', en: 'Money out' },
  left: { pt: 'Sobrou', en: 'Left over' },
  overspent: { pt: 'Você gastou mais do que recebeu. Veja abaixo onde dá para segurar.', en: 'You spent more than you received. See below where you can hold back.' },
  great: { pt: 'Muito bem! Você guardou {pct}% do que entrou.', en: 'Well done! You saved {pct}% of what came in.' },
  savedSome: {
    pt: 'Você guardou {pct}% do que entrou. A meta é chegar a {target}%.',
    en: 'You saved {pct}% of what came in. The goal is {target}%.',
  },
  tryNext: { pt: 'Tente guardar um pouco no próximo mês, mesmo que pouco.', en: 'Try to save something next month, even a little.' },
  chart: { pt: 'Quanto sobrou em cada mês', en: 'How much was left each month' },

  attention: { pt: 'O que merece atenção', en: 'What needs attention' },
  calm: {
    pt: '<b>Tudo tranquilo!</b> Nenhum gasto passou do limite e suas assinaturas estão no preço certo.',
    en: '<b>All calm!</b> No spending went over a limit and your subscriptions are at the right price.',
  },
  overLimit: { pt: 'Passou do limite em <b>{value}</b>', en: 'Over the limit by <b>{value}</b>' },
  usedPct: { pt: 'Já usou <b>{pct}%</b>. Sobram {value}', en: 'Already used <b>{pct}%</b>. {value} left' },
  spentOf: { pt: '{spent} de {limit}', en: '{spent} of {limit}' },
  cheaperSub: {
    pt: 'Você paga {price}. Existe plano por {cheapest}: economia de <b>{saves} por mês</b>.',
    en: 'You pay {price}. There is a plan for {cheapest}: you save <b>{saves} a month</b>.',
  },

  // Comparação
  comparedWith: { pt: 'Comparado com {month}', en: 'Compared with {month}' },
  what: { pt: 'O quê', en: 'What' },
  wentUp: { pt: 'subiu', en: 'up' },
  wentDown: { pt: 'caiu', en: 'down' },
  sameSpent: { pt: 'Você gastou o mesmo que em {month}.', en: 'You spent the same as in {month}.' },
  lessSpent: { pt: 'Você gastou {value} a menos que em {month}.', en: 'You spent {value} less than in {month}.' },
  moreSpent: { pt: 'Você gastou {value} a mais que em {month}.', en: 'You spent {value} more than in {month}.' },
  topSpending: { pt: 'Onde você mais gastou', en: 'Where you spent the most' },
  noSpending: { pt: 'Nenhum gasto anotado neste mês.', en: 'No spending recorded this month.' },

  // Semana
  week: { pt: 'Nos últimos 7 dias você gastou {value}', en: 'In the last 7 days you spent {value}' },
  weekLess: { pt: '<ok>{value} a menos</ok> que na semana anterior. Continue assim!', en: '<ok>{value} less</ok> than the week before. Keep it up!' },
  weekMore: { pt: '<warn>{value} a mais</warn> que na semana anterior.', en: '<warn>{value} more</warn> than the week before.' },

  // Dicas
  news: { pt: 'Notícias de economia', en: 'Economy news' },
  tips: { pt: 'Dicas para economizar', en: 'Money-saving tips' },
  loadingTips: { pt: 'Carregando dicas', en: 'Loading tips' },
  readMore: { pt: 'Ler mais', en: 'Read more' },
  tip1: {
    pt: 'Guarde um pouco logo que o salário cair. O que sobra no fim do mês costuma ser menos.',
    en: 'Save a little as soon as you get paid. What is left at the end of the month is usually less.',
  },
  tip2: { pt: 'Revise suas assinaturas: cancele o que você não usou no último mês.', en: "Review your subscriptions: cancel what you didn't use last month." },
  tip3: {
    pt: 'Antes de uma compra grande, espere um dia. Se ainda fizer sentido amanhã, compre.',
    en: 'Before a big purchase, wait a day. If it still makes sense tomorrow, buy it.',
  },
} satisfies Messages;
