import { LuFilter, LuSearch, LuZap } from 'react-icons/lu';
import { useCategories } from '../../../hooks/useCategories';
import type { PaletteId } from '../../../types/prefs';
import type { KindFilter, TransactionFiltersState } from '../hooks/useTransactionFilters';
import { catColor } from '../transactionUtils';
import styles from '../Transactions.module.css';
import { useT, type Msg } from '../../../i18n';
import { txMsg as tm } from '../../../i18n/messages/transactions';

export interface TransactionFiltersProps {
  /** Estado e ações vindos de useTransactionFilters. */
  filters: TransactionFiltersState;
  palette: PaletteId;
  dark: boolean;
}

const KIND_LABEL: Record<KindFilter, Msg> = { todas: tm.kindAll, receita: tm.kindIncome, despesa: tm.kindExpense };

/** Busca + "Todas / Receitas / Despesas" + chips de categoria e "Só impulso". */
export function TransactionFilters({ filters: f, palette, dark }: TransactionFiltersProps) {
  const t = useT();
  const categories = useCategories('despesa');
  return (
    <>
      <div className={styles.toolbar}>
        <label className={styles.search}>
          <LuSearch size={18} aria-hidden="true" />
          <span className={styles.srOnly}>{t(tm.search)}</span>
          <input
            type="search"
            placeholder={t(tm.searchPlaceholder)}
            value={f.search}
            onChange={(e) => f.changeSearch(e.target.value)}
          />
        </label>
        <div className={styles.seg} role="radiogroup" aria-label={t(tm.show)}>
          {(Object.keys(KIND_LABEL) as KindFilter[]).map((k) => (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={f.kindFilter === k}
              className={f.kindFilter === k ? styles.segOn : ''}
              onClick={() => f.changeKind(k)}
            >
              {t(KIND_LABEL[k])}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.chips} role="group" aria-label={t(tm.filterCategory)}>
        <button
          type="button"
          className={`${styles.chip} ${!f.catFilter && !f.onlyImpulse ? styles.chipOn : ''}`}
          aria-pressed={!f.catFilter && !f.onlyImpulse}
          onClick={f.showAllCategories}
        >
          <LuFilter size={15} /> {t(tm.allCategories)}
        </button>
        {categories.filter((c) => c.id !== 'outros').map((c) => {
          const Icon = c.icon;
          const on = f.catFilter === c.id;
          return (
            <button
              key={c.id}
              type="button"
              className={`${styles.chip} ${on ? styles.chipOn : ''}`}
              aria-pressed={on}
              onClick={() => f.toggleCategory(c.id)}
            >
              <Icon size={14} color={catColor(c.id, palette, dark)} aria-hidden="true" /> {c.label}
            </button>
          );
        })}
        <button
          type="button"
          className={`${styles.chip} ${styles.chipImpulse} ${f.onlyImpulse ? styles.chipOn : ''}`}
          aria-pressed={f.onlyImpulse}
          onClick={f.toggleImpulse}
        >
          <LuZap size={15} /> {t(tm.onlyImpulse)}
        </button>
      </div>
    </>
  );
}
