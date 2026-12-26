import type { IconType } from 'react-icons';
import {
  FaBox,
  FaBriefcase,
  FaCarSide,
  FaCoins,
  FaGamepad,
  FaGraduationCap,
  FaHeartPulse,
  FaHouse,
  FaMoneyBillWave,
  FaTv,
  FaUser,
  FaUtensils,
  FaPix,
} from 'react-icons/fa6';
import { LuBanknote, LuBarcode, LuCreditCard, LuLandmark } from 'react-icons/lu';
import type { PaymentMethod, TransactionKind } from '../types/transactions';
import { tr } from '../i18n';
import { categoryMsg, legacyBudgetMsg, paymentMsg } from '../i18n/messages/categories';

export interface TransactionCategory {
  id: string;
  label: string;
  kind: TransactionKind;
  icon: IconType;
  /** Cor da paleta padrão (as paletas de daltonismo trocam pela posição na lista). */
  color: string;
}

/** Categoria com o nome no idioma atual (o nome é lido na hora: `c.label` acompanha a troca de idioma). */
const category = (
  id: keyof typeof categoryMsg,
  kind: TransactionKind,
  icon: IconType,
  color: string,
): TransactionCategory => ({
  id,
  get label() {
    return tr(categoryMsg[id]);
  },
  kind,
  icon,
  color,
});

/**
 * As despesas usam os mesmos ids dos limites por categoria (DEFAULT_CATEGORIES),
 * para o gasto de cada transação contar no limite certo.
 */
export const EXPENSE_CATEGORIES: TransactionCategory[] = [
  category('alimentacao', 'despesa', FaUtensils, '#f97316'),
  category('transporte', 'despesa', FaCarSide, '#eab308'),
  category('casa', 'despesa', FaHouse, '#ef4444'),
  category('saude', 'despesa', FaHeartPulse, '#ec4899'),
  category('lazer', 'despesa', FaGamepad, '#8b5cf6'),
  category('educacao', 'despesa', FaGraduationCap, '#3b82f6'),
  category('despesasPessoais', 'despesa', FaUser, '#d946ef'),
  category('assinaturas', 'despesa', FaTv, '#e11d48'),
  category('outros', 'despesa', FaBox, '#0f766e'),
];

export const INCOME_CATEGORIES: TransactionCategory[] = [
  category('salario', 'receita', FaBriefcase, '#10b981'),
  category('extra', 'receita', FaMoneyBillWave, '#14b8a6'),
  category('outrasEntradas', 'receita', FaCoins, '#0ea5e9'),
];

export const ALL_CATEGORIES = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];

const FALLBACK: TransactionCategory = category('outros', 'despesa', FaBox, '#0f766e');

export const categoryById = (id: string) => ALL_CATEGORIES.find((c) => c.id === id) ?? FALLBACK;

/**
 * Nome de um limite por categoria. O nome fica salvo no perfil (em português, desde o onboarding):
 * se ainda é o nome padrão daquela categoria, mostra no idioma atual; se a pessoa mudou, mostra o dela.
 */
export function budgetName(id: string, savedName: string) {
  const msg = categoryMsg[id as keyof typeof categoryMsg];
  const legacy = legacyBudgetMsg[id as keyof typeof legacyBudgetMsg];
  if (legacy && (savedName === legacy.pt || savedName === legacy.en)) return tr(legacy);
  if (msg && (savedName === msg.pt || savedName === msg.en)) return tr(msg);
  return savedName;
}

/** Posição da categoria na lista, usada para escolher a cor nas paletas de daltonismo. */
export const categoryIndex = (id: string) =>
  Math.max(
    0,
    ALL_CATEGORIES.findIndex((c) => c.id === id),
  );

/** Formas de pagamento, cada uma com ícone e cor para o menu "Como pagou?". */
const method = (id: PaymentMethod & keyof typeof paymentMsg, icon: IconType, color: string) => ({
  id,
  get label() {
    return tr(paymentMsg[id]);
  },
  icon,
  color,
});

export const PAYMENT_METHODS: { id: PaymentMethod; label: string; icon: IconType; color: string }[] = [
  method('pix', FaPix, '#14b8a6'),
  method('debito', LuCreditCard, '#3b82f6'),
  method('credito', LuCreditCard, '#8b5cf6'),
  method('dinheiro', LuBanknote, '#16a34a'),
  method('boleto', LuBarcode, '#f97316'),
  method('deposito', LuLandmark, '#0ea5e9'),
];

export const methodLabel = (id: PaymentMethod) => PAYMENT_METHODS.find((m) => m.id === id)?.label ?? id;

/**
 * Categorização automática por palavras-chave da descrição — o mesmo mapa do servidor
 * (backend/src/utils/categorize.ts), para a sugestão aparecer enquanto a pessoa digita.
 */
const EXPENSE_KEYWORDS: Array<[string, string[]]> = [
  ['assinaturas', ['netflix', 'spotify', 'amazon prime', 'prime video', 'disney', 'hbo', 'youtube premium', 'globoplay', 'deezer', 'icloud', 'chatgpt', 'assinatura', 'gympass', 'wellhub']],
  ['educacao', ['faculdade', 'especializa', 'curso', 'escola', 'udemy', 'alura', 'livro', 'cursinho']],
  ['saude', ['farmácia', 'farmacia', 'dentista', 'médico', 'medico', 'consulta', 'exame', 'remédio', 'remedio', 'hospital', 'plano de saúde', 'plano de saude', 'psicólogo', 'psicologo', 'terapia', 'academia']],
  ['casa', ['aluguel', 'condomínio', 'condominio', 'energia', 'enel', 'conta de luz', 'água', 'agua', 'saneamento', 'internet', 'fibra', 'wifi', 'gás', 'iptu', 'reforma', 'limpeza']],
  ['transporte', ['uber', '99', 'posto', 'gasolina', 'combustível', 'combustivel', 'metro', 'metrô', 'ônibus', 'onibus', 'estacionamento', 'pedágio', 'pedagio', 'taxi', 'táxi', 'passagem', 'bilhete']],
  ['lazer', ['cinema', 'show', 'jogo', 'passeio', 'viagem', 'parque', 'teatro', 'festa', 'ingresso', 'steam', 'barzinho']],
  ['despesasPessoais', ['roupa', 'camiseta', 'tênis', 'tenis', 'shopping', 'shein', 'fone', 'celular', 'presente', 'cabelo', 'salão', 'salao', 'barbeiro', 'cosmético', 'cosmetico', 'sapato']],
  ['alimentacao', ['ifood', 'pizza', 'hambúrguer', 'hamburguer', 'restaurante', 'mercado', 'supermercado', 'padaria', 'feira', 'lanche', 'comida', 'almoço', 'almoco', 'jantar', 'café', 'cafe', 'açaí', 'acai', 'delivery', 'rappi', 'sorvete', 'açougue', 'acougue', 'burger', 'mcdonald', 'sushi']],
];

const INCOME_KEYWORDS: Array<[string, string[]]> = [
  ['salario', ['salário', 'salario', 'pagamento', 'holerite', 'pró-labore', 'pro-labore', 'pro labore']],
  ['extra', ['freela', 'freelance', 'bico', 'extra', 'comissão', 'comissao', 'venda', 'reembolso', 'cashback']],
];

/** Sugere a categoria pela descrição; devolve '' quando nenhuma palavra-chave bate. */
export function suggestCategory(description: string, kind: TransactionKind): string {
  const text = ` ${description.toLowerCase()} `;
  const table = kind === 'receita' ? INCOME_KEYWORDS : EXPENSE_KEYWORDS;
  for (const [slug, keywords] of table) {
    if (keywords.some((k) => text.includes(k))) return slug;
  }
  return '';
}
