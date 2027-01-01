import { useSyncExternalStore } from 'react';
import { INCOME_CATEGORIES, expenseCategories, type TransactionCategory } from '../data/transactionCategories';
import { getCustomCategories, onCategoriesChanged, type CustomCategory } from '../services/categoriesService';
import type { TransactionKind } from '../types/transactions';

/**
 * Categorias criadas pela pessoa (#24) como estado de React — rerende quando alguém
 * cria/edita/apaga uma, em qualquer tela.
 */
export const useCustomCategories = (): CustomCategory[] =>
  useSyncExternalStore(onCategoriesChanged, getCustomCategories);

/** Lista do "Em quê?": as do app + as criadas pela pessoa (só nas despesas). */
export function useCategories(kind: TransactionKind): TransactionCategory[] {
  useCustomCategories(); // assina as mudanças: categoria nova entra na lista na hora
  return kind === 'receita' ? INCOME_CATEGORIES : expenseCategories();
}
