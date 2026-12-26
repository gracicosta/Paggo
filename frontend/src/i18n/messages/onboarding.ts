import type { Messages } from '..';

/** Nomes dos 7 passos. */
export const stepNameMsg = {
  1: { pt: 'Boas-vindas', en: 'Welcome' },
  2: { pt: 'Acessibilidade', en: 'Accessibility' },
  3: { pt: 'Renda mensal', en: 'Monthly income' },
  4: { pt: 'Contas fixas', en: 'Fixed bills' },
  5: { pt: 'Limites', en: 'Limits' },
  6: { pt: 'Primeira meta', en: 'First goal' },
  7: { pt: 'Seu plano', en: 'Your plan' },
} satisfies Messages;

/** Etiqueta das ações do plano. O valor salvo continua em português (o servidor só aceita esses 4). */
export const planTagMsg = {
  Meta: { pt: 'Meta', en: 'Goal' },
  Economia: { pt: 'Economia', en: 'Saving' },
  Dica: { pt: 'Dica', en: 'Tip' },
  Atenção: { pt: 'Atenção', en: 'Heads up' },
} satisfies Messages;

/** Catálogos (o id fica salvo; o nome segue o idioma). */
export const incomeSourceMsg = {
  salario: { pt: 'Salário', en: 'Salary' },
  extras: { pt: 'Bicos / extras', en: 'Side jobs / extras' },
  mei: { pt: 'MEI / negócio', en: 'Own business' },
  aposentadoria: { pt: 'Aposentadoria', en: 'Retirement' },
  pensao: { pt: 'Pensão / ajuda', en: 'Pension / support' },
  outro: { pt: 'Outro', en: 'Other' },
} satisfies Messages;

export const houseBillMsg = {
  aluguel: { pt: 'Aluguel', en: 'Rent' },
  luz: { pt: 'Luz', en: 'Electricity' },
  agua: { pt: 'Água', en: 'Water' },
  internet: { pt: 'Internet', en: 'Internet' },
  celular: { pt: 'Celular', en: 'Phone' },
  gas: { pt: 'Gás', en: 'Gas' },
  escola: { pt: 'Escola', en: 'School' },
} satisfies Messages;

export const subscriptionMsg = {
  netflix: { pt: 'Netflix', en: 'Netflix' },
  spotify: { pt: 'Spotify', en: 'Spotify' },
  academia: { pt: 'Academia', en: 'Gym' },
  prime: { pt: 'Prime', en: 'Prime' },
} satisfies Messages;

export const limitCategoryMsg = {
  mercado: { pt: 'Alimentação', en: 'Food' },
  transporte: { pt: 'Transporte', en: 'Transportation' },
  lazer: { pt: 'Lazer', en: 'Leisure' },
  saude: { pt: 'Saúde', en: 'Health' },
} satisfies Messages;

/** Moldura do onboarding (painel roxo, cabeçalho do celular, botões, rodapé, janela do Premium). */
export const onbMsg = {
  start: { pt: 'Vamos começar', en: "Let's start" },
  createPlan: { pt: 'Criar meu plano', en: 'Create my plan' },
  openDashboard: { pt: 'Abrir meu painel', en: 'Open my dashboard' },
  continue: { pt: 'Continuar', en: 'Continue' },
  back: { pt: 'Voltar', en: 'Back' },
  backHome: { pt: 'Voltar para a tela inicial', en: 'Back to the home screen' },
  skip: { pt: 'Pular', en: 'Skip' },
  required: { pt: 'Obrigatória', en: 'Required' },
  optional: { pt: 'opcional', en: 'optional' },

  heroTitle1: { pt: 'Vamos montar', en: "Let's set up" },
  heroTitle2: { pt: 'o seu Paggo.', en: 'your Paggo.' },
  heroText: {
    pt: 'Algumas perguntas rápidas e o app já abre com seus números, seus limites e um plano feito para você.',
    en: 'A few quick questions and the app opens with your numbers, your limits and a plan made for you.',
  },
  time: { pt: 'Leva menos de 2 minutos', en: 'Takes less than 2 minutes' },
  steps: { pt: 'Passos do onboarding', en: 'Setup steps' },
  stepDone: { pt: ' (concluído, toque para voltar)', en: ' (done, tap to go back)' },
  stepCurrent: { pt: ' (passo atual)', en: ' (current step)' },
  backTo: { pt: 'Voltar para {name}', en: 'Back to {name}' },
  badgeChange: { pt: '<b>Dá para mudar tudo</b> depois', en: '<b>You can change everything</b> later' },
  badgeData: { pt: '<b>Só você</b> vê seus dados', en: '<b>Only you</b> see your data' },
  stepOf: { pt: 'Passo {n} de {total} · {name}', en: 'Step {n} of {total} · {name}' },
  stepOfShort: { pt: 'Passo <b>{n} de {total}</b>', en: 'Step <b>{n} of {total}</b>' },
  protected: { pt: 'Seus dados ficam protegidos', en: 'Your data stays protected' },

  // Janela do Premium
  close: { pt: 'Fechar', en: 'Close' },
  perMonth: { pt: 'por mês', en: 'a month' },
  perkSubs: { pt: 'Assinaturas sem limite (no grátis são {n})', en: 'Unlimited subscriptions (the free plan has {n})' },
  perkLimits: { pt: 'Limites em todas as categorias (no grátis são {n})', en: 'Limits on every category (the free plan has {n})' },
  perkAi: { pt: 'Assistente de IA sem limite de conversas', en: 'AI assistant with unlimited chats' },
  perkGoals: { pt: 'Várias metas ao mesmo tempo', en: 'Several goals at the same time' },
  premiumSoon: {
    pt: 'O pagamento chega na próxima versão. Você poderá assinar pelo menu do painel. Por enquanto, siga no plano grátis.',
    en: 'Payment arrives in the next version. You will be able to subscribe from the dashboard menu. For now, stay on the free plan.',
  },
  notNow: { pt: 'Agora não', en: 'Not now' },
  wantPremium: { pt: 'Quero o Premium', en: 'I want Premium' },
  seePremium: { pt: 'Ver Premium', en: 'See Premium' },
} satisfies Messages;

/** Passo 1. */
export const welcomeStepMsg = {
  hiName: { pt: 'Oi, {name}! Que bom ter você aqui.', en: "Hi, {name}! Great to have you here." },
  hi: { pt: 'Oi! Que bom ter você aqui.', en: 'Hi! Great to have you here.' },
  sub: {
    pt: 'O Paggo ajuda você a entender e organizar o seu dinheiro, sem complicação. Veja o que dá para fazer:',
    en: 'Paggo helps you understand and organize your money, without fuss. Here is what you can do:',
  },
  f1Title: { pt: 'Veja para onde vai seu dinheiro', en: 'See where your money goes' },
  f1Text: { pt: 'Gráficos simples mostram quanto entra, quanto sai e o que sobra.', en: 'Simple charts show what comes in, what goes out and what is left.' },
  f2Title: { pt: 'Defina limites e metas', en: 'Set limits and goals' },
  f2Text: {
    pt: 'Avisamos antes de você passar do limite e mostramos quanto falta para sua meta.',
    en: 'We warn you before you go over a limit and show how much is left for your goal.',
  },
  f3Title: { pt: 'Um plano feito pela IA', en: 'A plan made by AI' },
  f3Text: { pt: 'Dicas do dia a dia, em palavras simples, para o seu jeito de gastar.', en: 'Everyday tips, in plain words, for the way you spend.' },
  steps: { pt: 'São {n} passos rápidos.', en: 'There are {n} quick steps.' },
  stepsText: { pt: 'Só a renda é obrigatória. O resto você pode pular e preencher depois.', en: 'Only your income is required. You can skip the rest and fill it in later.' },
} satisfies Messages;

/** Passo 2. */
export const a11yStepMsg = {
  title: { pt: 'Deixe o Paggo do seu jeito', en: 'Make Paggo your own' },
  sub: { pt: 'Escolha como prefere ver o app. Dá para mudar depois nas configurações.', en: 'Choose how you like to see the app. You can change it later in settings.' },
  look: { pt: 'Aparência', en: 'Appearance' },
  light: { pt: 'Claro', en: 'Light' },
  dark: { pt: 'Escuro', en: 'Dark' },
  colors: { pt: 'Cores dos gráficos <em>para quem tem daltonismo</em>', en: 'Chart colors <em>for color blindness</em>' },
  padrao: { pt: 'Padrão', en: 'Default' },
  padraoHint: { pt: 'cores normais', en: 'normal colors' },
  protan: { pt: 'Vermelho e verde', en: 'Red and green' },
  protanHint: { pt: 'protan / deutan', en: 'protan / deutan' },
  tritan: { pt: 'Azul e amarelo', en: 'Blue and yellow' },
  tritanHint: { pt: 'tritan', en: 'tritan' },
  contraste: { pt: 'Alto contraste', en: 'High contrast' },
  contrasteHint: { pt: 'preto e branco', en: 'black and white' },
  size: { pt: 'Tamanho da letra <em>veja como fica e escolha</em>', en: 'Text size <em>see how it looks and choose</em>' },
  preview: { pt: 'Prévia', en: 'Preview' },
  previewName: { pt: 'Olá, {name}! Assim fica o texto.', en: 'Hello, {name}! This is how the text looks.' },
  previewText: { pt: 'Olá! Assim fica o texto.', en: 'Hello! This is how the text looks.' },
} satisfies Messages;

/** Passo 3. */
export const incomeStepMsg = {
  title: { pt: 'Quanto entra por mês para você?', en: 'How much comes in each month?' },
  sub: {
    pt: 'Pode ser um valor aproximado. Com ele, o Paggo calcula quanto dá para gastar e guardar.',
    en: 'An approximate amount is fine. With it, Paggo works out how much you can spend and save.',
  },
  label: { pt: 'Renda por mês, em reais', en: 'Monthly income, in reais' },
  perMonth: { pt: 'por mês', en: 'a month' },
  error: { pt: 'Digite quanto entra por mês. Pode ser um valor aproximado.', en: 'Enter how much comes in each month. An approximate amount is fine.' },
  hint: {
    pt: 'Some salário, bicos, pensão e outras entradas. Não precisa enviar documento.',
    en: 'Add up salary, side jobs, pension and other income. No documents needed.',
  },
  sources: { pt: 'De onde vem esse dinheiro? <em>pode marcar mais de um</em>', en: 'Where does this money come from? <em>you can pick more than one</em>' },
  payday: { pt: 'Em que dia costuma cair?', en: 'What day does it usually arrive?' },
  varies: { pt: 'Varia', en: 'It varies' },
  day: { pt: 'Dia {n}', en: 'Day {n}' },
} satisfies Messages;

/** Passo 4. */
export const billsStepMsg = {
  title: { pt: 'Quais contas você paga todo mês?', en: 'Which bills do you pay every month?' },
  sub: {
    pt: 'Toque nas que você tem e ajuste o valor. Assim o Paggo já desconta da sua renda.',
    en: 'Tap the ones you have and adjust the amount. Paggo then takes them out of your income.',
  },
  house: { pt: 'Contas da casa <em>toque para marcar</em>', en: 'Household bills <em>tap to select</em>' },
  lockedItem: { pt: '{name}: disponível no Premium', en: '{name}: available with Premium' },
  unpick: { pt: '{name}: desmarcar', en: '{name}: unselect' },
  pick: { pt: '{name}: marcar', en: '{name}: select' },
  addValue: { pt: '+ valor', en: '+ amount' },
  valueOf: { pt: 'Valor de {name} por mês', en: '{name} amount per month' },
  other: { pt: 'Outra', en: 'Other' },
  create: { pt: 'criar', en: 'create' },
  customName: { pt: 'Nome da conta', en: 'Bill name' },
  customPlaceholder: { pt: 'Ex.: Condomínio', en: 'E.g. Building fee' },
  customValue: { pt: 'Valor por mês', en: 'Amount per month' },
  add: { pt: 'Adicionar', en: 'Add' },
  subs: { pt: 'Assinaturas', en: 'Subscriptions' },
  freeCount: { pt: 'Plano grátis: {n} de {max}', en: 'Free plan: {n} of {max}' },
  subsFull: {
    pt: '<b>Chegou ao limite do plano grátis.</b> No Premium você cadastra assinaturas sem limite.',
    en: '<b>You reached the free plan limit.</b> With Premium you can add unlimited subscriptions.',
  },
  total: { pt: 'Total de contas fixas por mês', en: 'Total fixed bills per month' },
  none: {
    pt: 'Não tem nenhuma agora? Toque em “Pular”. Dá para cadastrar depois no painel.',
    en: 'None right now? Tap “Skip”. You can add them later on the dashboard.',
  },
} satisfies Messages;

/** Passo 5. */
export const limitsStepMsg = {
  title: { pt: 'Quanto quer gastar em cada coisa?', en: 'How much do you want to spend on each thing?' },
  sub: {
    pt: 'Sugerimos valores pela sua renda de <b>{income}</b>. Arraste para ajustar. Avisamos quando chegar perto do limite.',
    en: 'We suggest amounts based on your income of <b>{income}</b>. Drag to adjust. We let you know when you get close to the limit.',
  },
  typeValue: { pt: 'Digitar o valor', en: 'Type the amount' },
  limitOf: { pt: 'Limite de {name} por mês, em reais', en: '{name} limit per month, in reais' },
  removeOf: { pt: 'Tirar o limite de {name}', en: 'Remove the {name} limit' },
  remove: { pt: 'Tirar limite', en: 'Remove limit' },
  createFor: { pt: 'Criar limite para {name}', en: 'Create a limit for {name}' },
  createLimit: { pt: 'Criar limite', en: 'Create limit' },
  inPremium: { pt: 'Disponível no Premium', en: 'Available with Premium' },
  suggestion: { pt: 'Sugestão: {value} por mês', en: 'Suggested: {value} a month' },
  free: {
    pt: '<b>Plano grátis: limites em {n} categorias.</b> No Premium, em quantas quiser.',
    en: '<b>Free plan: limits on {n} categories.</b> With Premium, on as many as you like.',
  },
  month: { pt: 'Como fica o seu mês', en: 'How your month looks' },
  fixed: { pt: 'Contas fixas', en: 'Fixed bills' },
  limits: { pt: 'Limites', en: 'Limits' },
  short: { pt: 'Falta', en: 'Short' },
  left: { pt: 'Sobra', en: 'Left' },
  over: {
    pt: 'Contas e limites passam da sua renda. Diminua algum limite para fechar o mês no azul.',
    en: 'Bills and limits are more than your income. Lower a limit to end the month in the black.',
  },
} satisfies Messages;

/** Passo 6. */
export const goalStepMsg = {
  title: { pt: 'Qual é o seu primeiro sonho?', en: 'What is your first dream?' },
  sub: { pt: 'Escolha uma meta. O Paggo mostra quanto guardar por mês para chegar lá.', en: 'Choose a goal. Paggo shows how much to save each month to get there.' },
  type: { pt: 'Tipo de meta', en: 'Goal type' },
  name: { pt: 'Nome da meta', en: 'Goal name' },
  otherPlaceholder: { pt: 'Ex.: Notebook novo', en: 'E.g. New laptop' },
  placeholder: { pt: 'Ex.: {type} para Salvador', en: 'E.g. {type} to Salvador' },
  amount: { pt: 'Quanto precisa', en: 'How much you need' },
  when: { pt: 'Em quanto tempo?', en: 'How long?' },
  months6: { pt: '6 meses', en: '6 months' },
  months12: { pt: '12 meses', en: '12 months' },
  months18: { pt: '18 meses', en: '18 months' },
  years2: { pt: '2 anos', en: '2 years' },
  saving: { pt: 'Guardando <big>{value} por mês</big>', en: 'Saving <big>{value} a month</big>' },
  fits: { pt: 'Isso cabe na sua sobra de {value}. 🎉', en: 'This fits in your {value} left over. 🎉' },
  tooMuch: { pt: 'Passa da sua sobra de {value}. Tente um prazo maior.', en: 'This is more than your {value} left over. Try a longer time frame.' },
  nothingLeft: {
    pt: 'Hoje não sobra dinheiro no mês. Reveja contas e limites ou escolha um prazo maior.',
    en: 'Right now nothing is left each month. Review bills and limits or choose a longer time frame.',
  },
  pickDate: { pt: 'Escolher data', en: 'Pick a date' },
  pickDateDialog: { pt: 'Escolher mês e ano da meta', en: 'Choose the month and year of the goal' },
  clear: { pt: 'Limpar', en: 'Clear' },
  close: { pt: 'Fechar', en: 'Close' },
} satisfies Messages;

/** Passo 7. */
export const planStepMsg = {
  readyName: { pt: 'Seu plano está pronto, {name}!', en: 'Your plan is ready, {name}!' },
  ready: { pt: 'Seu plano está pronto!', en: 'Your plan is ready!' },
  subGoal: {
    pt: 'A IA olhou sua renda, suas contas e sua meta. Estes são os 3 primeiros passos:',
    en: 'The AI looked at your income, your bills and your goal. These are the first 3 steps:',
  },
  sub: { pt: 'A IA olhou sua renda, suas contas. Estes são os 3 primeiros passos:', en: 'The AI looked at your income and your bills. These are the first 3 steps:' },
  thinking: { pt: 'A IA está montando o seu plano…', en: 'The AI is putting your plan together…' },
  preview: { pt: 'Prévia do seu painel', en: 'Preview of your dashboard' },
  income: { pt: 'Renda do mês', en: 'Monthly income' },
  committed: { pt: 'Já comprometido', en: 'Already committed' },
  goalOf: { pt: '0 de {value}', en: '0 of {value}' },
  left: { pt: 'Sobra do mês', en: 'Left this month' },
  chat: {
    pt: 'Quer conversar sobre o plano? O assistente fica no canto da tela. No plano grátis são {n} perguntas por mês.',
    en: 'Want to talk about the plan? The assistant is in the corner of the screen. The free plan has {n} questions a month.',
  },
} satisfies Messages;

/** Plano gerado no passo 7 (fica salvo no idioma em que foi feito, como qualquer texto da pessoa). */
export const aiPlanMsg = {
  yourGoal: { pt: 'sua meta', en: 'your goal' },
  onDay: { pt: 'no dia {n}', en: 'on day {n}' },
  onPayday: { pt: 'no dia em que o dinheiro cair', en: 'on the day the money arrives' },
  goalText: { pt: 'Separe **{value}** {when}, assim que o salário cair.', en: 'Set aside **{value}** {when}, as soon as you get paid.' },
  goalDetail: { pt: 'Vai direto para o cofrinho "{name}".', en: 'It goes straight to the "{name}" piggy bank.' },
  reserveText: { pt: 'Comece uma reserva: guarde **{value}** {when}.', en: 'Start an emergency fund: save **{value}** {when}.' },
  reserveDetail: { pt: 'Uma reserva evita aperto quando aparece um gasto inesperado.', en: 'A fund saves you from a tight spot when an unexpected expense shows up.' },
  weekText: { pt: 'Tente gastar até **{value} por semana** em {name}.', en: 'Try to spend up to **{value} a week** on {name}.' },
  weekDetail: { pt: 'Assim você fica dentro do limite de {value}.', en: 'That keeps you within the {value} limit.' },
  foodText: { pt: 'Defina um limite para **alimentação**: cerca de {value} por mês.', en: 'Set a limit for **food**: about {value} a month.' },
  foodDetail: { pt: 'Você pode criar limites a qualquer momento no painel.', en: 'You can create limits at any time on the dashboard.' },
  overText: { pt: 'Suas contas e limites passam da renda em **{value}**.', en: 'Your bills and limits are **{value}** over your income.' },
  overDetail: { pt: 'Revise os limites ou aumente o prazo da meta para fechar o mês no azul.', en: 'Review the limits or extend the goal time frame to end the month in the black.' },
  cancelFrees: { pt: 'Cancelar {name} libera {value} por mês.', en: 'Canceling {name} frees up {value} a month.' },
  cancelFaster1: { pt: 'Cancelar {name} ajuda a chegar na meta 1 mês antes.', en: 'Canceling {name} helps you reach the goal 1 month earlier.' },
  cancelFaster: { pt: 'Cancelar {name} ajuda a chegar na meta {n} meses antes.', en: 'Canceling {name} helps you reach the goal {n} months earlier.' },
  subsText: { pt: 'Suas assinaturas somam **{value}**. Usa todas?', en: 'Your subscriptions add up to **{value}**. Do you use them all?' },
  leftText: { pt: 'Ainda sobram **{value}** por mês no seu plano.', en: '**{value}** a month is still left in your plan.' },
  leftDetail: { pt: 'Anote os gastos do dia a dia no Paggo para ver para onde esse valor vai.', en: 'Record your daily spending in Paggo to see where that money goes.' },
} satisfies Messages;
