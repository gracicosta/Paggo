import { LuUndo2, LuX } from 'react-icons/lu';
import styles from '../Transactions.module.css';
import { useT } from '../../../i18n';
import { txCommonMsg as tc } from '../../../i18n/messages/transactions';

export interface UndoToastProps {
  text: string;
  /** Quando existe, mostra o botão "Desfazer". */
  onUndo?: () => void;
  onClose: () => void;
}

/** Aviso no rodapé ("Despesa salva.", "... foi excluída. Desfazer"). */
export function UndoToast({ text, onUndo, onClose }: UndoToastProps) {
  const t = useT();
  return (
    <div className={styles.toast} role="status">
      <span>{text}</span>
      {onUndo && (
        <button type="button" onClick={onUndo}>
          <LuUndo2 size={16} /> {t(tc.undo)}
        </button>
      )}
      <button type="button" className={styles.toastClose} onClick={onClose} aria-label={t(tc.closeNotice)}>
        <LuX size={16} />
      </button>
    </div>
  );
}
