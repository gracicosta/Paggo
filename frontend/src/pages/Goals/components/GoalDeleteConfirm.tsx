import { LuTrash2 } from 'react-icons/lu';
import { Modal } from '../../../components/ui/Modal';
import type { GoalView } from '../../../data/goalSummary';
import { brlInt } from '../../../utils/format';
import txStyles from '../../Transactions/Transactions.module.css';
import { Button } from '../../../components/ui/Button';
import { useT } from '../../../i18n';
import { goalsMsg as gm } from '../../../i18n/messages/goals';
import { txCommonMsg as tc } from '../../../i18n/messages/transactions';

export interface GoalDeleteConfirmProps {
  goal: GoalView;
  onConfirm: () => void;
  onCancel: () => void;
}

/** "Excluir esta meta?" O foco começa no Cancelar, para ninguém apagar sem querer. */
export function GoalDeleteConfirm({ goal, onConfirm, onCancel }: GoalDeleteConfirmProps) {
  const t = useT();
  return (
    <Modal title={t(gm.deleteTitle)} role="alertdialog" size="sm" onClose={onCancel}>
      <div className={txStyles.confirm}>
        <div className={txStyles.confirmItem}>
          <b>{goal.title}</b>
          <span>{t(gm.savedAmount, { value: brlInt(goal.saved) })}</span>
        </div>
        <p className={txStyles.muted}>{t(gm.deleteNote)}</p>
        <div className={txStyles.formActions}>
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
