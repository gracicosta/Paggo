import type { Request, Response } from 'express';
import { z } from 'zod';

/**
 * Idiomas da API: português (padrão) e inglês.
 * O app manda o idioma escolhido no cabeçalho Accept-Language ("en" ou "pt-BR");
 * sem o cabeçalho (ou com outro idioma) tudo responde em português, como hoje.
 */
export type Lang = 'pt' | 'en';
export type MsgVars = Record<string, string | number>;

type MsgValue = string | ((vars: MsgVars) => string);
type MsgEntry = { pt: MsgValue; en: MsgValue };

/** Idioma do pedido: primeiro idioma do cabeçalho; só "en" muda, o resto cai em pt. */
export function requestLang(req: Request): Lang {
  const first = String(req.headers['accept-language'] ?? '')
    .split(',')[0]
    .split(';')[0]
    .trim()
    .toLowerCase();
  return first === 'en' || first.startsWith('en-') ? 'en' : 'pt';
}

/** Idioma resolvido pelo middleware (res.locals.lang); fora de pedido, português. */
export const langOf = (res: Response): Lang => (res.locals?.lang === 'en' ? 'en' : 'pt');

/**
 * Catálogo de mensagens da API — mesmo formato do front ({ pt, en }).
 * Entradas com função recebem variáveis: msg(res, 'key', { n: 3 }).
 */
export const messages = {
  /* Genéricas */
  'common.invalidSession': { pt: 'Sessão inválida.', en: 'Invalid session.' },
  'common.userNotFound': { pt: 'Usuário não encontrado.', en: 'User not found.' },
  'common.internalError': { pt: 'Erro interno no servidor.', en: 'Internal server error.' },
  'common.amountPositive': { pt: 'Informe um valor maior que zero.', en: 'Enter an amount greater than zero.' },
  'common.invalidValue': { pt: 'Valor inválido.', en: 'Invalid value.' },
  'common.invalidData': { pt: 'Dados inválidos.', en: 'Invalid data.' },

  /* Middleware de sessão */
  'session.missing': {
    pt: 'Sessão ausente ou expirada. Faça login novamente.',
    en: 'Your session is missing or has expired. Please sign in again.',
  },
  'session.csrf': {
    pt: 'Pedido recusado. Recarregue a página e tente de novo.',
    en: 'Request denied. Reload the page and try again.',
  },
  'session.revoked': { pt: 'Sessão encerrada. Faça login novamente.', en: 'Session ended. Please sign in again.' },
  'session.tokenInvalid': { pt: 'Token inválido ou expirado.', en: 'Invalid or expired token.' },
  'session.demoReadOnly': {
    pt: 'A conta de demonstração é somente leitura.',
    en: 'The demo account is read-only.',
  },
  'session.tooMany': {
    pt: 'Muitas tentativas. Tente de novo em instantes.',
    en: 'Too many attempts. Try again in a moment.',
  },

  /* Validação (Zod) */
  'validation.required': { pt: 'Campo obrigatório.', en: 'Required field.' },
  'validation.name': { pt: 'Informe seu nome completo.', en: 'Enter your full name.' },
  'validation.email': { pt: 'E-mail inválido.', en: 'Invalid email.' },
  'validation.cpf': { pt: 'CPF inválido.', en: 'Invalid CPF.' },
  'validation.birthDate': { pt: 'Data de nascimento inválida.', en: 'Invalid date of birth.' },
  'validation.resetToken': { pt: 'Link de redefinição inválido.', en: 'Invalid reset link.' },
  'validation.passwordMin': {
    pt: 'A senha precisa ter pelo menos 8 caracteres.',
    en: 'The password must be at least 8 characters.',
  },
  'validation.question': { pt: 'Escreva uma pergunta.', en: 'Write a question.' },
  'validation.goalAmount': { pt: 'Informe quanto quer juntar.', en: 'Enter how much you want to save.' },
  'validation.date': { pt: 'Data inválida (use aaaa-mm-dd).', en: 'Invalid date (use yyyy-mm-dd).' },
  'validation.dateFuture': {
    pt: 'Data inválida ou futura (use aaaa-mm-dd até hoje).',
    en: 'Invalid or future date (use yyyy-mm-dd up to today).',
  },
  'validation.amountTooBig': { pt: 'Valor grande demais.', en: 'Amount too large.' },

  /* Autenticação */
  'auth.registerInvalid': { pt: 'Dados de cadastro inválidos.', en: 'Invalid sign-up data.' },
  'auth.googleTicketRequired': {
    pt: 'Cadastro com Google exige o ticket emitido pelo login. Entre com Google de novo.',
    en: 'Signing up with Google requires the ticket issued at sign-in. Sign in with Google again.',
  },
  'auth.signupSessionExpired': {
    pt: 'Sessão de cadastro expirada. Entre com Google de novo.',
    en: 'Your sign-up session expired. Sign in with Google again.',
  },
  'auth.cpfMismatch': {
    pt: 'CPF e data de nascimento não conferem na Receita Federal. Confere os dados?',
    en: "Your CPF and date of birth don't match the Receita Federal records. Double-check them?",
  },
  'auth.cpfIrregular': {
    pt: 'Esse CPF está com pendência na Receita Federal.',
    en: 'This CPF has pending issues with Receita Federal.',
  },
  'auth.registerConflict': {
    pt: 'Não foi possível criar a conta com esses dados. Se você já tem conta no Paggo, entre ou use "Esqueci minha senha".',
    en: "We couldn't create an account with this information. If you already have a Paggo account, sign in or use \"Forgot my password\".",
  },
  'auth.loginInvalid': { pt: 'Informe e-mail e senha.', en: 'Enter your email and your password.' },
  'auth.badCredentials': { pt: 'E-mail ou senha incorretos.', en: 'Incorrect email or password.' },
  'auth.googleAccount': {
    pt: 'Essa conta usa login com Google. Clique em "Entrar com Google".',
    en: 'This account uses Google sign-in. Click "Sign in with Google".',
  },
  'auth.googleMissing': {
    pt: 'Envie um accessToken do Google ou um perfil mock habilitado.',
    en: 'Send a Google accessToken or an enabled mock profile.',
  },
  'auth.mockDisabled': {
    pt: 'Autenticação mock do Google desabilitada neste ambiente.',
    en: 'Google mock authentication is disabled in this environment.',
  },
  'auth.demoDisabled': {
    pt: 'Modo demonstração desabilitado neste ambiente.',
    en: 'Demo mode is disabled in this environment.',
  },
  'auth.demoNoDelete': {
    pt: 'A conta de demonstração não pode ser excluída.',
    en: 'The demo account cannot be deleted.',
  },
  'auth.wrongPassword': {
    pt: 'Senha incorreta. Confira e tente de novo.',
    en: 'Incorrect password. Check it and try again.',
  },
  'auth.confirmEmailToDelete': {
    pt: 'Digite seu e-mail para confirmar a exclusão.',
    en: 'Type your email to confirm the deletion.',
  },
  'auth.emailAlreadyVerified': { pt: 'E-mail já confirmado.', en: 'Email already confirmed.' },
  'auth.verifyLinkGenerated': { pt: 'Link de confirmação gerado.', en: 'Confirmation link generated.' },
  'auth.verifyLinkSent': {
    pt: 'Enviamos o link de confirmação para seu e-mail.',
    en: 'We sent the confirmation link to your email.',
  },
  'auth.verifyLinkInvalid': {
    pt: 'Link de confirmação inválido ou expirado.',
    en: 'This confirmation link is invalid or has expired.',
  },
  'auth.linkOtherAccount': {
    pt: 'Este link pertence a outra conta.',
    en: 'This link belongs to another account.',
  },
  'auth.resetGeneric': {
    pt: 'Se este e-mail existir, enviaremos um link de redefinição.',
    en: 'If this email exists, we will send a reset link.',
  },
  'auth.resetLinkInvalid': {
    pt: 'Link de redefinição inválido ou expirado.',
    en: 'This reset link is invalid or has expired.',
  },

  /* Login com Google (verificação de token) */
  'google.notConfigured': {
    pt: 'Login com Google não configurado neste ambiente.',
    en: 'Google sign-in is not configured in this environment.',
  },
  'google.tokenInvalid': {
    pt: 'Token do Google inválido ou expirado.',
    en: 'Invalid or expired Google token.',
  },
  'google.tokenOtherApp': {
    pt: 'Token do Google emitido para outro aplicativo.',
    en: 'Google token issued for another application.',
  },
  'google.emailNotVerified': {
    pt: 'A conta Google não tem um e-mail verificado.',
    en: 'This Google account does not have a verified email.',
  },
  'google.noEmail': {
    pt: 'A conta Google não informou um e-mail.',
    en: 'The Google account did not provide an email.',
  },

  /* Onboarding e plano grátis */
  'onboarding.invalid': { pt: 'Dados de onboarding inválidos.', en: 'Invalid onboarding data.' },
  'plan.categories': {
    pt: (v) => `No plano grátis são limites em até ${v.n} categorias. Remova um limite ou conheça o Premium.`,
    en: (v) => `The free plan allows limits on up to ${v.n} categories. Remove a limit or check out Premium.`,
  },
  'plan.subscriptions': {
    pt: (v) => `No plano grátis são até ${v.n} assinaturas. Remova uma ou conheça o Premium.`,
    en: (v) => `The free plan allows up to ${v.n} subscriptions. Remove one or check out Premium.`,
  },
  'plan.goals': {
    pt: (v) => `No plano grátis são até ${v.n} cofrinhos em andamento. Conclua uma meta ou conheça o Premium.`,
    en: (v) => `The free plan allows up to ${v.n} piggy banks in progress. Finish a goal or check out Premium.`,
  },
  'plan.aiPlan': {
    pt: (v) => `No plano grátis é ${v.n} plano por mês. O Premium libera planos ilimitados.`,
    en: (v) => `The free plan includes ${v.n} plan per month. Premium unlocks unlimited plans.`,
  },
  'plan.aiChat': {
    pt: (v) => `No plano grátis são ${v.n} perguntas por mês. O Premium libera o assistente sem limite.`,
    en: (v) => `The free plan includes ${v.n} questions per month. Premium unlocks the assistant with no limit.`,
  },
  'plan.customCategories': {
    pt: (v) => `No plano grátis dá para criar até ${v.n} categorias. Conheça o Premium.`,
    en: (v) => `The free plan allows up to ${v.n} custom categories. Check out Premium.`,
  },

  /* Transações e contas */
  'tx.invalid': { pt: 'Transação inválida.', en: 'Invalid transaction.' },
  'tx.notFound': { pt: 'Transação não encontrada.', en: 'Transaction not found.' },
  'tx.listInvalid': { pt: 'Lista de transações inválida.', en: 'Invalid transaction list.' },
  'tx.accountName': {
    pt: 'Nome da conta deve ter de 2 a 60 caracteres.',
    en: 'Account name must be 2 to 60 characters.',
  },
  'tx.importContent': {
    pt: 'Envie o conteúdo do extrato (OFX ou CSV, até 2 MB).',
    en: 'Send the statement file content (OFX or CSV, up to 2 MB).',
  },
  'tx.importEmpty': {
    pt: 'Não encontrei transações nesse arquivo. Use OFX ou CSV com data, descrição e valor.',
    en: "I couldn't find transactions in that file. Use OFX or CSV with date, description and amount.",
  },

  /* Cofrinhos (metas) */
  'goal.invalidData': { pt: 'Dados da meta inválidos.', en: 'Invalid goal data.' },
  'goal.notFound': { pt: 'Cofrinho não encontrado.', en: 'Piggy bank not found.' },
  'goal.withdrawMax': {
    pt: (v) => `Esta meta tem R$ ${v.amount}. Dá para tirar até esse valor.`,
    en: (v) => `This goal has R$ ${v.amount}. You can withdraw up to that amount.`,
  },

  /* Assistente de IA */
  'ai.invalidQuestion': { pt: 'Pergunta inválida.', en: 'Invalid question.' },

  /* Mercado */
  'market.merchantNotFound': { pt: 'Comerciante não identificado.', en: 'Merchant not identified.' },

  /* Lembretes (WhatsApp / e-mail) */
  'rem.noNvoip': {
    pt: 'Lembretes por WhatsApp não estão configurados no servidor.',
    en: 'WhatsApp reminders are not configured on the server.',
  },
  'rem.noPhone': {
    pt: 'Cadastre seu WhatsApp no perfil para receber lembretes.',
    en: 'Add your WhatsApp number in your profile to get reminders.',
  },
  'rem.phoneInvalid': {
    pt: 'Telefone inválido. Use DDD + número, ex.: (11) 99999-8888.',
    en: 'Invalid phone. Use area code + number, e.g.: (11) 99999-8888.',
  },
  'rem.templateMissing': {
    pt: 'Template de WhatsApp não configurado no servidor.',
    en: 'WhatsApp template is not configured on the server.',
  },
  'rem.sendCodeFailed': {
    pt: 'Não consegui enviar o código no WhatsApp. Tente de novo em instantes.',
    en: "We couldn't send the code on WhatsApp. Try again in a moment.",
  },
  'rem.registerFirst': {
    pt: 'Cadastre seu WhatsApp primeiro — aí enviamos o código.',
    en: 'Add your WhatsApp number first — then we send you the code.',
  },
  'rem.codeExpired': {
    pt: 'O código venceu. Salve o número de novo para receber outro.',
    en: 'The code expired. Save your number again to get a new one.',
  },
  'rem.tooManyAttempts': {
    pt: 'Muitas tentativas. Salve o número de novo para receber outro código.',
    en: 'Too many attempts. Save your number again to get a new code.',
  },
  'rem.codeWrong': {
    pt: 'Código incorreto. Confira a mensagem no WhatsApp.',
    en: 'Incorrect code. Check the message on WhatsApp.',
  },
  'rem.confirmFirst': {
    pt: 'Confirme seu número com o código que enviamos no WhatsApp.',
    en: 'Confirm your number with the code we sent you on WhatsApp.',
  },
  'rem.noSavingGoal': {
    pt: 'Nenhuma meta em andamento para lembrar.',
    en: 'No goal in progress to remind you about.',
  },
  'rem.noBills': {
    pt: 'Nenhum boleto pedindo atenção neste mês.',
    en: 'No bills needing attention this month.',
  },
  'rem.invalidType': {
    pt: 'Tipo de lembrete inválido (use "bill" ou "saving").',
    en: 'Invalid reminder type (use "bill" or "saving").',
  },
  'rem.cooldown': {
    pt: 'Aguarde um minuto para enviar outro lembrete.',
    en: 'Wait a minute before sending another reminder.',
  },
  'rem.sendFailed': {
    pt: 'Não consegui enviar o lembrete agora. Tente de novo em instantes.',
    en: "We couldn't send the reminder now. Try again in a moment.",
  },
  'rem.prefInvalid': {
    pt: 'Envie "enabled" como verdadeiro ou falso.',
    en: 'Send "enabled" as true or false.',
  },
  'rem.whatsappCode': {
    pt: (v) => `Seu código de confirmação do Paggo: ${v.code} (vale por 10 min)`,
    en: (v) => `Your Paggo confirmation code: ${v.code} (valid for 10 min)`,
  },

  /* Assinatura Premium (Mercado Pago) */
  'billing.unavailable': {
    pt: 'O pagamento ainda não está disponível. Tente de novo em instantes.',
    en: "Payments aren't available yet. Try again in a moment.",
  },
  'billing.alreadyActive': { pt: 'Sua assinatura Premium já está ativa.', en: 'Your Premium subscription is already active.' },
  'billing.checkoutFailed': {
    pt: 'Não consegui abrir a página de pagamento agora. Tente de novo em instantes.',
    en: "I couldn't open the checkout page now. Try again in a moment.",
  },
  'billing.nothingToCancel': { pt: 'Não há assinatura ativa para cancelar.', en: 'There is no active subscription to cancel.' },
  'billing.cancelFailed': {
    pt: 'Não consegui cancelar agora. Tente de novo em instantes.',
    en: "I couldn't cancel it now. Try again in a moment.",
  },

  /* Categorias personalizadas */
  'categories.invalid': { pt: 'Dados da categoria inválidos.', en: 'Invalid category data.' },
  'categories.nameRequired': { pt: 'Informe o nome da categoria.', en: 'Enter the category name.' },
  'categories.iconRequired': { pt: 'Escolha um ícone para a categoria.', en: 'Pick an icon for the category.' },
  'categories.nothingToUpdate': { pt: 'Nada para atualizar na categoria.', en: 'Nothing to update on the category.' },
  'categories.notFound': { pt: 'Categoria não encontrada.', en: 'Category not found.' },
  'categories.duplicate': { pt: 'Você já tem uma categoria com esse nome.', en: 'You already have a category with that name.' },
  'categories.onlyCustom': {
    pt: 'Só dá para editar ou excluir as categorias que você criou.',
    en: 'Only the categories you created can be edited or deleted.',
  },

  /* Boletos e limites (rótulos devolvidos pela API) */
  'bill.paid': { pt: 'Pago', en: 'Paid' },
  'bill.overdue': {
    pt: (v) => `Vencido há ${v.days} ${v.days === 1 ? 'dia' : 'dias'}`,
    en: (v) => `${v.days === 1 ? '1 day' : `${v.days} days`} overdue`,
  },
  'bill.dueToday': { pt: 'Vence hoje', en: 'Due today' },
  'bill.dueIn': {
    pt: (v) => `Vence em ${v.days} ${v.days === 1 ? 'dia' : 'dias'}`,
    en: (v) => `Due in ${v.days === 1 ? '1 day' : `${v.days} days`}`,
  },
  'bill.chargedOn': {
    pt: (v) => `Cobrada dia ${v.day}`,
    en: (v) => `Charged on day ${v.day}`,
  },
  'alert.limitOver': {
    pt: (v) => `${v.name} estourou o limite do mês (Passou R$ ${v.amount})`,
    en: (v) => `${v.name} went over this month's limit (Over by R$ ${v.amount})`,
  },
  'alert.limitWarn': {
    pt: (v) => `${v.name} passou de 80% do limite (Sobrou R$ ${v.amount})`,
    en: (v) => `${v.name} passed 80% of the limit (R$ ${v.amount} left)`,
  },

  /* Lembretes agendados (WhatsApp/e-mail) — texto da mensagem */
  'rem.billSummary': {
    pt: (v) =>
      `Você tem ${v.count} ${v.count === 1 ? 'boleto' : 'boletos'} pedindo atenção: ${v.parts}. Abra o Paggo para conferir.`,
    en: (v) =>
      `You have ${v.count} ${v.count === 1 ? 'bill' : 'bills'} needing attention: ${v.parts}. Open Paggo to check.`,
  },
  'rem.partOverdue': {
    pt: (v) => `${v.n} ${v.n === 1 ? 'vencido' : 'vencidos'}`,
    en: (v) => `${v.n} overdue`,
  },
  'rem.partToday': {
    pt: (v) => `${v.n} vence${v.n === 1 ? '' : 'm'} hoje`,
    en: (v) => `${v.n} due today`,
  },
  'rem.partSoon': {
    pt: (v) => `${v.n} vence${v.n === 1 ? '' : 'm'} em poucos dias`,
    en: (v) => `${v.n} due in a few days`,
  },
  'rem.savingGoal': {
    pt: (v) =>
      `Sua meta está ${v.pct}% concluída — um aporte pequeno hoje te deixa mais perto. Abra o Paggo e veja o plano.`,
    en: (v) => `Your goal is ${v.pct}% done — a small deposit today gets you closer. Open Paggo and see the plan.`,
  },

  /* E-mails transacionais */
  'mail.verifySubject': { pt: 'Paggo — confirme seu e-mail', en: 'Paggo — confirm your email' },
  'mail.verifyBody': {
    pt: (v) =>
      `Olá, ${v.name}!\n\nConfirme seu e-mail no Paggo abrindo este link (vale por 24h):\n${v.link}\n\nSe não foi você, ignore este e-mail.`,
    en: (v) =>
      `Hi, ${v.name}!\n\nConfirm your Paggo email by opening this link (valid for 24h):\n${v.link}\n\nIf it wasn't you, ignore this email.`,
  },
  'mail.resetSubject': { pt: 'Paggo — redefinir sua senha', en: 'Paggo — reset your password' },
  'mail.resetBody': {
    pt: (v) =>
      `Olá, ${v.name}!\n\nRedefina sua senha abrindo este link (vale por 15 min):\n${v.link}\n\nSe não foi você, ignore este e-mail — sua senha não muda.`,
    en: (v) =>
      `Hi, ${v.name}!\n\nReset your password by opening this link (valid for 15 min):\n${v.link}\n\nIf it wasn't you, ignore this email — your password stays the same.`,
  },
  'mail.billSubject': {
    pt: 'Paggo — seus boletos pedem atenção',
    en: 'Paggo — your bills need attention',
  },
  'mail.billBody': {
    pt: (v) => `Olá, ${v.name}!\n\n${v.text}\n\nAbra o Paggo: ${v.url}`,
    en: (v) => `Hi, ${v.name}!\n\n${v.text}\n\nOpen Paggo: ${v.url}`,
  },
} satisfies Record<string, MsgEntry>;

export type MsgKey = keyof typeof messages;

/** Texto da mensagem no idioma pedido. */
export function msgOf(lang: Lang, key: MsgKey, vars?: MsgVars): string {
  const entry = messages[key][lang];
  return typeof entry === 'function' ? entry(vars ?? {}) : entry;
}

/** Atalho dentro das rotas: usa o idioma que o middleware guardou em res.locals. */
export function msg(res: Response, key: MsgKey, vars?: MsgVars): string {
  return msgOf(langOf(res), key, vars);
}

/** R$ formatado no idioma: "1.234,56" (pt) ou "1,234.56" (en). */
export function fmtMoney(v: number, lang: Lang = 'pt'): string {
  return Math.abs(v).toLocaleString(lang === 'en' ? 'en-US' : 'pt-BR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

/**
 * Erros genéricos do Zod (sem mensagem explícita no schema) no idioma pedido.
 * Uso: schema.safeParse(body, { errorMap: zodErrorMap(langOf(res)) }).
 * Mensagens explícitas do schema continuam tendo prioridade.
 */
export function zodErrorMap(lang: Lang): z.ZodErrorMap {
  return (issue, ctx) => {
    if (issue.code === z.ZodIssueCode.invalid_type && issue.received === 'undefined') {
      return { message: msgOf(lang, 'validation.required') };
    }
    if (issue.code === z.ZodIssueCode.invalid_enum_value || issue.code === z.ZodIssueCode.invalid_literal) {
      return { message: msgOf(lang, 'common.invalidValue') };
    }
    if (
      issue.code === z.ZodIssueCode.too_small ||
      issue.code === z.ZodIssueCode.too_big ||
      issue.code === z.ZodIssueCode.invalid_date
    ) {
      return { message: msgOf(lang, 'common.invalidData') };
    }
    return { message: ctx.defaultError };
  };
}
