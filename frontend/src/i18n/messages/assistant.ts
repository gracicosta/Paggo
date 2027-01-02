import type { Messages } from '..';

/** Janelas do menu do perfil (renda, senha, WhatsApp, excluir conta). */
export const profileMsg = {
  cancel: { pt: 'Cancelar', en: 'Cancel' },
  close: { pt: 'Fechar', en: 'Close' },
  back: { pt: 'Voltar', en: 'Back' },

  // Renda
  income: { pt: 'Minha renda por mês', en: 'My monthly income' },
  salary: { pt: 'Salário ou renda principal', en: 'Salary or main income' },
  extra: { pt: 'Extras (bicos, pensão…)', en: 'Extras (side jobs, pension…)' },
  incomeError: { pt: 'Informe quanto entra por mês.', en: 'Enter how much comes in each month.' },
  incomeNote: {
    pt: 'Vale para os limites sugeridos, o plano da IA e os próximos meses. O que já entrou neste mês continua em Transações.',
    en: 'It is used for suggested limits, the AI plan and the coming months. What already came in this month stays in Transactions.',
  },
  saveIncome: { pt: 'Salvar renda', en: 'Save income' },

  // Senha
  password: { pt: 'Trocar senha', en: 'Change password' },
  googleUser: { pt: 'Você entra com o Google, então a senha é a da sua conta Google.', en: 'You sign in with Google, so your password is your Google account password.' },
  newPassword: { pt: 'Nova senha', en: 'New password' },
  repeatPassword: { pt: 'Repita a nova senha', en: 'Repeat the new password' },
  weak: { pt: 'A senha precisa ter 8 caracteres ou mais, com letra e número.', en: 'The password needs 8 or more characters, with a letter and a number.' },
  different: { pt: 'As senhas não são iguais.', en: 'The passwords do not match.' },
  changed: { pt: 'Senha trocada! Use a nova senha no próximo login.', en: 'Password changed! Use the new password next time you sign in.' },
  linkSent: {
    pt: 'Enviamos um link para {email}. Abra o e-mail para confirmar a nova senha.',
    en: 'We sent a link to {email}. Open the email to confirm the new password.',
  },
  passwordFailed: { pt: 'Não deu para trocar a senha agora. Tente de novo.', en: 'Could not change the password right now. Please try again.' },

  // WhatsApp
  whatsapp: { pt: 'Lembretes no WhatsApp', en: 'WhatsApp reminders' },
  removed: { pt: 'WhatsApp removido. Você não recebe mais lembretes.', en: 'WhatsApp removed. You will no longer get reminders.' },
  saved: { pt: 'Pronto! Você vai receber os lembretes nesse WhatsApp.', en: 'Done! You will get reminders on this WhatsApp.' },
  saveFailed: { pt: 'Não consegui salvar agora. Tente de novo.', en: 'Could not save right now. Please try again.' },
  confirmed: { pt: 'Número confirmado! Você vai receber os lembretes nesse WhatsApp.', en: 'Number confirmed! You will get reminders on this WhatsApp.' },
  confirmFailed: { pt: 'Não consegui confirmar agora. Tente de novo.', en: 'Could not confirm right now. Please try again.' },
  codeSent: {
    pt: 'Enviamos um código de 6 dígitos no seu WhatsApp. Digite ele aqui para ativar os lembretes.',
    en: 'We sent a 6-digit code to your WhatsApp. Enter it here to turn on reminders.',
  },
  testCode: { pt: ' (Teste: {code})', en: ' (Test: {code})' },
  code: { pt: 'Código do WhatsApp', en: 'WhatsApp code' },
  confirming: { pt: 'Confirmando…', en: 'Confirming…' },
  confirmNumber: { pt: 'Confirmar número', en: 'Confirm number' },
  current: {
    pt: 'WhatsApp atual: {phone}. Digite um novo número para trocar, ou deixe vazio para remover.',
    en: 'Current WhatsApp: {phone}. Enter a new number to change it, or leave it empty to remove it.',
  },
  intro: {
    pt: 'Digite seu WhatsApp com DDD para receber lembretes de boletos e das suas metas. Sem número cadastrado, os lembretes vão por e-mail (dá para desligar em Configurações → Avisos).',
    en: 'Enter your WhatsApp with area code to get reminders about bills and your goals. Without a number, reminders go by email (you can turn them off in Settings → Reminders).',
  },
  phone: { pt: 'WhatsApp com DDD', en: 'WhatsApp with area code' },
  privacy: { pt: 'Usamos seu número só para enviar os lembretes que você pedir. Nada de propaganda.', en: 'We only use your number to send the reminders you ask for. No ads.' },
  saving: { pt: 'Salvando…', en: 'Saving…' },
  saveWhatsapp: { pt: 'Salvar WhatsApp', en: 'Save WhatsApp' },

  // Excluir conta
  delete: { pt: 'Excluir minha conta', en: 'Delete my account' },
  deleteText: {
    pt: 'Isso apaga <b>todos os seus dados</b>: transações, boletos, limites e metas. <b>Não dá para desfazer.</b>',
    en: 'This erases <b>all your data</b>: transactions, bills, limits and goals. <b>It cannot be undone.</b>',
  },
  typeEmail: { pt: 'Digite seu e-mail ({email}) para confirmar', en: 'Type your email ({email}) to confirm' },
  typePassword: { pt: 'Digite sua senha para confirmar', en: 'Type your password to confirm' },
  deleteFailed: { pt: 'Não consegui excluir agora. Tente de novo.', en: 'Could not delete right now. Please try again.' },
  keep: { pt: 'Não, manter', en: 'No, keep it' },
  deleting: { pt: 'Excluindo…', en: 'Deleting…' },
  yesDelete: { pt: 'Sim, excluir', en: 'Yes, delete' },
} satisfies Messages;

/** Aviso do topo quando o servidor não salvou. */
export const syncMsg = {
  failed: { pt: 'Não consegui salvar suas últimas mudanças no servidor.', en: 'Could not save your latest changes to the server.' },
  retry: { pt: 'Tentar de novo', en: 'Try again' },
} satisfies Messages;

/** Janela do assistente. */
export const chatMsg = {
  open: { pt: 'Abrir assistente do Paggo', en: 'Open the Paggo assistant' },
  close: { pt: 'Fechar assistente', en: 'Close assistant' },
  title: { pt: 'Assistente do Paggo', en: 'Paggo assistant' },
  subtitle: { pt: 'Respostas curtas, sem termos difíceis', en: 'Short answers, no jargon' },
  typing: { pt: 'O assistente está escrevendo', en: 'The assistant is typing' },
  placeholder: { pt: 'Pergunte do seu jeito…', en: 'Ask in your own words…' },
  question: { pt: 'Sua pergunta', en: 'Your question' },
  send: { pt: 'Enviar', en: 'Send' },
  hello: {
    pt: 'Oi! Sou o assistente do Paggo. Pode perguntar do seu jeito, sem medo de palavra difícil.',
    en: "Hi! I'm the Paggo assistant. Ask in your own words, no jargon needed.",
  },
  helloLeft: { pt: 'Oi! Este mês sobraram {value} até agora.', en: 'Hi! This month {value} is left so far.' },
  helloShort: { pt: 'Oi! Este mês está faltando {value} até agora.', en: 'Hi! This month you are {value} short so far.' },
  watchLeft: { pt: ' Olho no teto de {name}: só restam {value}.', en: ' Watch the {name} limit: only {value} left.' },
  watchOver: { pt: ' Olho no teto de {name}: já estourou.', en: ' Watch the {name} limit: it is already over.' },
  howHelp: { pt: ' Em que posso ajudar?', en: ' How can I help?' },
  qPizza: { pt: 'Posso pedir pizza hoje?', en: 'Can I order pizza today?' },
  qGoal: { pt: 'Quanto falta para "{name}"?', en: 'How much is left for "{name}"?' },
  qGoalNoName: { pt: 'Quanto falta para a meta?', en: 'How much is left for the goal?' },
  qSubs: { pt: 'Alguma assinatura minha subiu de preço?', en: 'Did any of my subscriptions go up in price?' },
  qDollar: { pt: 'Como está o dólar hoje?', en: 'How is the dollar today?' },
  deposited: { pt: 'Pronto! Guardei R$ 50 no cofrinho — ele encheu um pouquinho mais.', en: 'Done! I saved R$ 50 in the piggy bank — it got a little fuller.' },
  actionDeposit: { pt: 'Guardar R$ 50 agora', en: 'Save R$ 50 now' },
  actionLog: { pt: 'Anotar esse gasto', en: 'Log this expense' },
} satisfies Messages;

/** Janela "Seu plano do mês". */
export const planModalMsg = {
  title: { pt: 'Seu plano do mês', en: 'Your plan for the month' },
  sub: { pt: 'O Paggo olhou sua renda, seus limites e suas metas. Primeiros passos:', en: 'Paggo looked at your income, your limits and your goals. First steps:' },
  loading: { pt: 'Montando seu plano…', en: 'Putting your plan together…' },
  premium: {
    pt: 'Por <b>{price}/mês</b>: planos ilimitados, assistente sem limite e histórico do ano todo.',
    en: 'For <b>{price}/month</b>: unlimited plans, unlimited assistant and the whole year of history.',
  },
} satisfies Messages;

/** Respostas e plano locais do assistente (quando a API não responde). */
export const aiLocalMsg = {
  food: { pt: 'alimentação', en: 'food' },
  foodShort: { pt: 'comida', en: 'food' },

  // Plano
  goalText: { pt: 'Guarde **{value} por mês** no cofrinho "{name}".', en: 'Save **{value} a month** in the "{name}" piggy bank.' },
  goalTextNoName: { pt: 'Guarde **{value} por mês** no cofrinho.', en: 'Save **{value} a month** in the piggy bank.' },
  goalDetail: { pt: 'Faltam {value} para a meta ({pct}% completa).', en: '{value} left for the goal ({pct}% done).' },
  goalDetailNoPct: { pt: 'Faltam {value} para a meta.', en: '{value} left for the goal.' },
  noGoalText: { pt: 'Crie um cofrinho e guarde um valor fixo por mês.', en: 'Create a piggy bank and save a fixed amount each month.' },
  noGoalDetail: { pt: 'Uma reserva evita aperto quando aparece gasto inesperado.', en: 'A fund saves you from a tight spot when an unexpected expense shows up.' },
  weekText: { pt: 'Tente gastar até **{value} por semana** em {name}.', en: 'Try to spend up to **{value} a week** on {name}.' },
  weekDetail: { pt: 'Já saiu {spent} do teto de {limit}.', en: '{spent} of the {limit} limit already spent.' },
  noLimitText: { pt: 'Defina um teto para a categoria que mais pesa no mês.', en: 'Set a limit for the category that weighs the most each month.' },
  noLimitDetail: { pt: 'O Paggo avisa quando chegar perto de 80% do combinado.', en: 'Paggo lets you know when you get close to 80% of the plan.' },
  redText: { pt: 'O mês fechou **{value} no vermelho**.', en: 'The month closed **{value} in the red**.' },
  redDetail: { pt: 'Corte o maior gasto por impulso primeiro — é o ajuste mais rápido.', en: 'Cut the biggest impulse purchase first — it is the quickest fix.' },
  subsText: { pt: 'Suas assinaturas somam **{month}/mês** ({year}/ano).', en: 'Your subscriptions add up to **{month}/month** ({year}/year).' },
  subsDetail: { pt: 'Cancelar a que você menos usa já libera dinheiro para a meta.', en: 'Canceling the one you use least frees up money for the goal.' },
  leftText: { pt: 'Ainda sobram **{value}** no plano do mês.', en: '**{value}** is still left in the plan for the month.' },
  leftDetail: { pt: 'Anote os gastos do dia a dia para ver para onde esse valor vai.', en: 'Record your daily spending to see where that money goes.' },

  // Chat
  tipFoodLeft: {
    pt: 'Em {name} ainda restam {value} do teto. Troque um pedido por comida de casa e anote cada gasto: já faz diferença.',
    en: '{value} of the {name} limit is still left. Swap one delivery for a home-cooked meal and log every expense: it already makes a difference.',
  },
  tipFoodOver: {
    pt: '{name} já passou do teto este mês. Segure essa categoria até a virada e combine um valor por semana no mês que vem.',
    en: '{name} is already over the limit this month. Hold back on it until the month turns, and set a weekly amount next month.',
  },
  tipTop: {
    pt: 'O primeiro corte mais fácil é {name}: já saiu {spent} do teto de {limit}. Segurar essa categoria até o fim do mês já ajuda bastante.',
    en: 'The easiest first cut is {name}: {spent} of the {limit} limit already spent. Holding back on it until the end of the month already helps a lot.',
  },
  tipGeneric: {
    pt: 'Comece pelo que mais pesa: veja "Onde você mais gastou" nos Insights e crie um limite para essa categoria. O Paggo avisa quando chegar em 80%.',
    en: 'Start with what weighs most: see "Where you spent the most" in Insights and create a limit for that category. Paggo lets you know when you reach 80%.',
  },
  orderNoLimit: {
    pt: 'Pode pedir com tranquilidade — você ainda não definiu teto para comida. Se quiser, crie um limite na aba Limites para o Paggo te avisar antes de apertar.',
    en: "Go ahead and order — you haven't set a food limit yet. If you like, create one in the Limits tab so Paggo warns you before things get tight.",
  },
  orderOver: {
    pt: 'Melhor deixar para amanhã: o teto de {name} já estourou. Se pedir, passa do combinado do mês.',
    en: 'Better leave it for tomorrow: the {name} limit is already over. If you order, you go past the plan for the month.',
  },
  orderCareful: {
    pt: 'Dá, mas com cuidado: só restam {value} no teto de {name}. Que tal dividir a conta?',
    en: 'You can, but carefully: only {value} left in the {name} limit. How about splitting the bill?',
  },
  orderOk: { pt: 'Pode pedir! Ainda restam {value} no teto de {name} este mês.', en: 'Go ahead! {value} is still left in the {name} limit this month.' },
  goalLeft: {
    pt: 'Faltam {value} para "{name}". Você já guardou {pct}% — cada depósito, mesmo pequeno, encurta o caminho.',
    en: '{value} left for "{name}". You have already saved {pct}% — every deposit, even a small one, shortens the way.',
  },
  goalLeftNoName: {
    pt: 'Faltam {value} para a meta. Você já guardou {pct}% — cada depósito, mesmo pequeno, encurta o caminho.',
    en: '{value} left for the goal. You have already saved {pct}% — every deposit, even a small one, shortens the way.',
  },
  noGoal: {
    pt: 'Você ainda não tem uma meta em andamento. Que tal criar um cofrinho na aba Metas? Pode ser viagem, reserva ou o que quiser.',
    en: "You don't have a goal in progress yet. How about creating a piggy bank in the Goals tab? It can be a trip, an emergency fund or anything you like.",
  },
  bills: {
    pt: 'Boletos atrasados costumam ter multa e juros por dia — quanto antes pagar, menos pesa. Se estiver apertado, veja no Dashboard qual vence primeiro e pague esse.',
    en: 'Late bills usually have a fine and daily interest — the sooner you pay, the less it weighs. If money is tight, check the Dashboard for the one due first and pay that one.',
  },
  subs: {
    pt: 'Suas assinaturas somam {month} por mês — {year} por ano. Usa todas? Cancelar uma já libera dinheiro para o cofrinho.',
    en: 'Your subscriptions add up to {month} a month — {year} a year. Do you use them all? Canceling one frees up money for the piggy bank.',
  },
  noSubs: {
    pt: 'Você não cadastrou assinaturas no onboarding. Se tiver alguma, vale anotar para o Paggo somar no mês.',
    en: "You didn't add any subscriptions during setup. If you have any, add them so Paggo can count them in the month.",
  },
  balance: { pt: 'Este mês entraram {in} e saíram {out}.', en: 'This month {in} came in and {out} went out.' },
  balanceLeft: { pt: ' Sobraram {value} até agora.', en: ' {value} is left so far.' },
  balanceShort: { pt: ' Faltam {value} para fechar no azul.', en: ' {value} is missing to end in the black.' },
  help: {
    pt: 'Posso ajudar com limites, boletos, assinaturas e metas. Tente perguntar: "Posso pedir pizza hoje?" ou "Quanto falta para minha meta?".',
    en: 'I can help with limits, bills, subscriptions and goals. Try asking: "Can I order pizza today?" or "How much is left for my goal?".',
  },
} satisfies Messages;
