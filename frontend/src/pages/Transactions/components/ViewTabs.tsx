import { LuArrowLeftRight, LuReceipt, LuWallet } from 'react-icons/lu';
import styles from '../Limits.module.css';
import { useT, type Msg } from '../../../i18n';
import { txCommonMsg as tc } from '../../../i18n/messages/transactions';

/** As visões da aba Transações. */
export type TransactionsView = 'lancamentos' | 'limites' | 'boletos';

const VIEWS: { id: TransactionsView; label: Msg; icon: typeof LuWallet }[] = [
  { id: 'lancamentos', label: tc.tabEntries, icon: LuArrowLeftRight },
  { id: 'limites', label: tc.tabLimits, icon: LuWallet },
  { id: 'boletos', label: tc.tabBills, icon: LuReceipt },
];

export interface ViewTabsProps {
  view: TransactionsView;
  onChange: (view: TransactionsView) => void;
}

/** "Lançamentos | Limites do mês", embaixo do título das duas telas. */
export function ViewTabs({ view, onChange }: ViewTabsProps) {
  const t = useT();
  return (
    <nav className={styles.viewTabs} aria-label={t(tc.tabsLabel)}>
      {VIEWS.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          className={view === id ? styles.viewOn : ''}
          aria-current={view === id ? 'page' : undefined}
          onClick={() => onChange(id)}
        >
          <Icon size={16} aria-hidden="true" /> {t(label)}
        </button>
      ))}
    </nav>
  );
}
