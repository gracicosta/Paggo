import { LuPencil, LuTrash2 } from 'react-icons/lu';
import { categoryById, methodLabel } from '../../../data/transactionCategories';
import type { PaletteId } from '../../../types/prefs';
import type { Transaction } from '../../../types/transactions';
import { brl } from '../../../utils/format';
import { catColor, signed, txDescription } from '../transactionUtils';
import styles from '../Transactions.module.css';
import { useT } from '../../../i18n';
import { txCommonMsg as tc, txMsg as tm } from '../../../i18n/messages/transactions';

export interface TransactionRowProps {
  transaction: Transaction;
  palette: PaletteId;
  dark: boolean;
  /** Tocar na linha ou no lápis. */
  onEdit: (t: Transaction) => void;
  /** Tocar na lixeira (a tela pede confirmação antes de apagar). */
  onDelete: (t: Transaction) => void;
}

/** Uma linha da lista: ícone da categoria, descrição, forma de pagamento, valor e ações. */
export function TransactionRow({ transaction: tx, palette, dark, onEdit, onDelete }: TransactionRowProps) {
  const t = useT();
  const cat = categoryById(tx.category);
  const color = catColor(tx.category, palette, dark);
  const Icon = cat.icon;
  return (
    <li className={styles.row}>
      {/* Tocar na linha abre a edição (no celular é o único jeito; lá os ícones ficam escondidos) */}
      <button
        type="button"
        className={styles.rowOpen}
        onClick={() => onEdit(tx)}
        aria-label={t(tx.kind === 'receita' ? tm.rowIn : tm.rowOut, { name: txDescription(tx.description), value: brl(tx.amount) })}
      >
        <span className={styles.rowIcon} style={{ background: `${color}22`, color }} aria-hidden="true">
          <Icon size={18} />
        </span>
        <div className={styles.rowText}>
          <b>{txDescription(tx.description)}</b>
          <span>
            {cat.label}
            <span className={styles.method}>· {methodLabel(tx.method)}</span>
            {tx.impulse && <em className={styles.tag}>{t(tm.impulseTag)}</em>}
          </span>
        </div>
        <span className={`${styles.amount} ${tx.kind === 'receita' ? styles.amountIn : ''}`}>
          {signed(tx) >= 0 ? '+' : '−'} {brl(tx.amount)}
        </span>
      </button>
      <span className={styles.rowActions}>
        <button type="button" onClick={() => onEdit(tx)} aria-label={t(tc.editItem, { name: txDescription(tx.description) })} title={t(tc.edit)}>
          <LuPencil size={16} />
        </button>
        <button
          type="button"
          className={styles.del}
          onClick={() => onDelete(tx)}
          aria-label={t(tc.deleteItem, { name: txDescription(tx.description) })}
          title={t(tc.delete)}
        >
          <LuTrash2 size={16} />
        </button>
      </span>
    </li>
  );
}
