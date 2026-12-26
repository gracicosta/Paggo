import { LuTrash2 } from 'react-icons/lu';
import { Modal } from '../../../components/ui/Modal';
import type { Transaction } from '../../../types/transactions';
import { brl } from '../../../utils/format';
import styles from '../Transactions.module.css';
import { Button } from '../../../components/ui/Button';
import { useT } from '../../../i18n';
import { txCommonMsg as tc, txMsg as tm } from '../../../i18n/messages/transactions';
import { txDescription } from '../transactionUtils';

export interface DeleteConfirmProps {
  transaction: Transaction;
  onConfirm: () => void;
  onCancel: () => void;
}

/** "Excluir esta transação?" O foco começa no Cancelar, para ninguém apagar sem querer. */
export function DeleteConfirm({ transaction: tx, onConfirm, onCancel }: DeleteConfirmProps) {
  const t = useT();
  return (
    <Modal title={t(tm.deleteTitle)} role="alertdialog" size="sm" onClose={onCancel}>
      <div className={styles.confirm}>
        <div className={styles.confirmItem}>
          <b>{txDescription(tx.description)}</b>
          <span className={tx.kind === 'receita' ? styles.amountIn : ''}>
            {tx.kind === 'receita' ? '+' : '−'} {brl(tx.amount)}
          </span>
        </div>
        <p className={styles.muted}>{t(tm.deleteNote)}</p>
        <div className={styles.formActions}>
          <Button variant="ghost" onClick={onCancel} data-autofocus>
            {t(tc.cancel)}
          </Button>
          <Button variant="danger" onClick={onConfirm}>
            <LuTrash2 size={17} /> {t(tc.delete)}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
