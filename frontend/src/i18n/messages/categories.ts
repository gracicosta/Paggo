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

/** Categorias criadas pela pessoa (#24): a janela "Nova categoria" e o cartão de Configurações. */
export const customMsg = {
  newTitle: { pt: 'Nova categoria', en: 'New category' },
  editTitle: { pt: 'Editar categoria', en: 'Edit category' },
  nameLabel: { pt: 'Nome', en: 'Name' },
  namePlaceholder: { pt: 'Ex.: Pets, Viagens, Vó', en: 'e.g. Pets, Trips, Grandma' },
  iconLabel: { pt: 'Escolha um ícone', en: 'Pick an icon' },
  create: { pt: 'Criar', en: 'Create' },
  save: { pt: 'Salvar', en: 'Save' },
  newButton: { pt: '+ Criar', en: '+ New' },
  duplicate: { pt: 'Você já tem uma categoria com esse nome.', en: 'You already have a category with that name.' },
  limitHint: {
    pt: '{used} de {max} no plano grátis',
    en: '{used} of {max} on the free plan',
  },
  created: { pt: 'Categoria criada.', en: 'Category created.' },
  savedMsg: { pt: 'Categoria salva.', en: 'Category saved.' },
  deleted: { pt: 'Categoria excluída.', en: 'Category deleted.' },
  deleteTitle: { pt: 'Excluir “{name}”?', en: 'Delete “{name}”?' },
  deleteText: {
    pt: 'Os gastos dela passam para “Outros” e o limite dessa categoria some junto.',
    en: 'Its expenses move to “Other” and that category’s limit is removed.',
  },
  deleteAction: { pt: 'Excluir', en: 'Delete' },
  empty: { pt: 'Nenhuma categoria sua ainda.', en: 'No custom categories yet.' },
} satisfies Messages;

export const paymentMsg = {
  pix: { pt: 'Pix', en: 'Pix' },
  debito: { pt: 'Cartão de débito', en: 'Debit card' },
  credito: { pt: 'Cartão de crédito', en: 'Credit card' },
  dinheiro: { pt: 'Dinheiro', en: 'Cash' },
  boleto: { pt: 'Boleto', en: 'Bank slip' },
  deposito: { pt: 'Depósito', en: 'Deposit' },
} satisfies Messages;
