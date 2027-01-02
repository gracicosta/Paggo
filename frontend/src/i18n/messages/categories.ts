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
  nameRequired: { pt: 'Digite um nome para a categoria.', en: 'Type a name for the category.' },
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

/** Nome de cada ícone da "Nova categoria", lido pelo leitor de tela (ids de data/customCategoryIcons.ts). */
export const customIconMsg = {
  paw: { pt: 'Patinha', en: 'Paw' },
  cart: { pt: 'Carrinho', en: 'Cart' },
  plane: { pt: 'Avião', en: 'Plane' },
  gift: { pt: 'Presente', en: 'Gift' },
  gym: { pt: 'Academia', en: 'Gym' },
  tools: { pt: 'Ferramenta', en: 'Tools' },
  baby: { pt: 'Bebê', en: 'Baby' },
  cat: { pt: 'Gato', en: 'Cat' },
  dog: { pt: 'Cachorro', en: 'Dog' },
  leaf: { pt: 'Folha', en: 'Leaf' },
  music: { pt: 'Música', en: 'Music' },
  book: { pt: 'Livro', en: 'Book' },
  tshirt: { pt: 'Camiseta', en: 'T-shirt' },
  bike: { pt: 'Bicicleta', en: 'Bike' },
  camera: { pt: 'Câmera', en: 'Camera' },
  beach: { pt: 'Praia', en: 'Beach' },
} satisfies Messages;

export const paymentMsg = {
  pix: { pt: 'Pix', en: 'Pix' },
  debito: { pt: 'Cartão de débito', en: 'Debit card' },
  credito: { pt: 'Cartão de crédito', en: 'Credit card' },
  dinheiro: { pt: 'Dinheiro', en: 'Cash' },
  boleto: { pt: 'Boleto', en: 'Bank slip' },
  deposito: { pt: 'Depósito', en: 'Deposit' },
} satisfies Messages;
