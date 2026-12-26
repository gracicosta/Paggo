import { useState } from 'react';
import { motion } from 'motion/react';
import { LuSparkles } from 'react-icons/lu';
import { useGoals } from '../../../hooks/useGoals';
import { sendWhatsAppReminderRemote } from '../../../services/authService';
import { suggestedSaving } from '../../../services/aiService';
import { brl } from '../../../utils/format';
import { monthYear, parseIsoMonth } from '../../../utils/dates';
import { fade } from '../../../components/animations/fade';
import styles from '../Dashboard.module.css';
import { useT } from '../../../i18n';
import { Rich } from '../../../i18n/Rich';
import { dashMsg as dm } from '../../../i18n/messages/dashboard';

type Goal = ReturnType<typeof useGoals>['totals']['active'][number];

/**
 * "Insight da IA": a meta mais próxima de terminar e quanto guardar por mês para chegar lá.
 * "Criar lembrete" manda o lembrete da meta no WhatsApp (Nvoip).
 */
export function InsightCard({ focusGoal, totalIn }: { focusGoal: Goal | undefined; totalIn: number }) {
  const t = useT();
  const [reminder, setReminder] = useState<{ state: 'idle' | 'sending' | 'sent' | 'error'; msg: string }>({
    state: 'idle',
    msg: '',
  });
  const sendSavingReminder = async () => {
    setReminder({ state: 'sending', msg: '' });
    try {
      await sendWhatsAppReminderRemote('saving');
      setReminder({ state: 'sent', msg: t(dm.reminderSentMsg) });
    } catch (err) {
      setReminder({
        state: 'error',
        msg: err instanceof Error ? err.message : t(dm.reminderError),
      });
    }
  };
  // Meta sem prazo: 10% da renda por mês, a mesma sugestão do plano da IA
  const noDeadlineSaving = focusGoal ? suggestedSaving(focusGoal.left, totalIn) : 0;
  const monthsToGoal = noDeadlineSaving > 0 ? Math.ceil(focusGoal!.left / noDeadlineSaving) : 0;
  // Com prazo, o insight usa o mesmo valor por mês da tela de Metas e do plano da IA
  const focusDeadline = focusGoal?.deadline ? parseIsoMonth(focusGoal.deadline) : null;
  return (
    <motion.article {...fade(5)} className={`${styles.card} ${styles.insight}`}>
      <span className={styles.insightTag}>
        <LuSparkles size={15} /> {t(dm.insightTag)}
      </span>
      {focusGoal && focusGoal.perMonth > 0 && focusDeadline ? (
        <p>
          <Rich
            msg={dm.insightDeadline}
            vars={{ value: brl(focusGoal.perMonth, 0), goal: focusGoal.title, when: monthYear(focusDeadline.m, focusDeadline.y) }}
            tags={{ b: (x) => <b>{x}</b> }}
          />
        </p>
      ) : focusGoal ? (
        <p>
          <Rich
            msg={dm.insightNoDeadline}
            vars={{
              value: brl(noDeadlineSaving, 0),
              goal: focusGoal.title,
              when: monthsToGoal === 1 ? t(dm.oneMonth) : t(dm.months, { n: monthsToGoal }),
            }}
            tags={{ b: (x) => <b>{x}</b> }}
          />
        </p>
      ) : (
        <p>{t(dm.allGoalsDone)}</p>
      )}
      <button
        type="button"
        className={styles.insightBtn}
        disabled={reminder.state === 'sending'}
        onClick={() => void sendSavingReminder()}
      >
        {t(reminder.state === 'sending' ? dm.sending : reminder.state === 'sent' ? dm.reminderSent : dm.createReminder)}
      </button>
      {reminder.state === 'sent' && <small className={`${styles.insightNote} ${styles.insightNoteOk}`}>{reminder.msg}</small>}
      {reminder.state === 'error' && <small className={`${styles.insightNote} ${styles.insightNoteErr}`} role="alert">{reminder.msg}</small>}
    </motion.article>
  );
}
