import type { Messages } from '..';

/** Nomes das categorias padrão e das formas de pagamento (o que fica salvo é o id, não o nome). */
export const categoryMsg = {
  alimentacao: { pt: 'Alimentação', en: 'Food' },
  transporte: { pt: 'Transporte', en: 'Transport' },
  casa: { pt: 'Casa', en: 'Home' },
  saude: { pt: 'Saúde', en: 'Health' },
  lazer: { pt: 'Lazer', en: 'Leisure' },
  educacao: { pt: 'Educação', en: 'Education' },
  despesasPessoais: { pt: 'Compras', en: 'Shopping' },
  assinaturas: { pt: 'Assinaturas', en: 'Subscriptions' },
  outros: { pt: 'Outros', en: 'Other' },
  salario: { pt: 'Salário', en: 'Salary' },
  extra: { pt: 'Renda extra', en: 'Extra income' },
  outrasEntradas: { pt: 'Outras entradas', en: 'Other income' },
} satisfies Messages;

/** Nomes antigos dos limites padrão (salvos no perfil de quem já usava o app). */
export const legacyBudgetMsg = {
  casa: { pt: 'Casa & Moradia', en: 'Home & Housing' },
  despesasPessoais: { pt: 'Despesas Pessoais', en: 'Personal expenses' },
} satisfies Messages;

export const paymentMsg = {
  pix: { pt: 'Pix', en: 'Pix' },
  debito: { pt: 'Cartão de débito', en: 'Debit card' },
  credito: { pt: 'Cartão de crédito', en: 'Credit card' },
  dinheiro: { pt: 'Dinheiro', en: 'Cash' },
  boleto: { pt: 'Boleto', en: 'Bank slip' },
  deposito: { pt: 'Depósito', en: 'Deposit' },
} satisfies Messages;
