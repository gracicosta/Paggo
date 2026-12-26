import type { GoalView } from '../../../data/goalSummary';
import { brlInt } from '../../../utils/format';
import { fromIsoDate, monthsLower } from '../../../utils/dates';
import { Pill } from '../../../components/finance/Pill';
import styles from '../Goals.module.css';
import { useT } from '../../../i18n';
import { goalsMsg as gm } from '../../../i18n/messages/goals';

/** Linha de uma meta já conquistada ("Celular novo · ✓ Concluída em agosto"). */
export function DoneGoalRow({ goal: g }: { goal: GoalView }) {
  const t = useT();
  const Icon = g.type.icon;
  const when = g.completedAt ? monthsLower()[fromIsoDate(g.completedAt).getMonth()] : '';
  return (
    <li className={styles.done} style={{ '--goal-color': g.color } as React.CSSProperties}>
      <span className={styles.goalIcon} aria-hidden="true">
        <Icon size={19} />
      </span>
      <span className={styles.goalName}>
        <b>{g.title}</b>
        <small>{t(gm.savedAmount, { value: brlInt(g.saved) })}</small>
      </span>
      <Pill tone="ok">
        <span aria-hidden="true">✓</span> {when ? t(gm.completedIn, { month: when }) : t(gm.completed)}
      </Pill>
    </li>
  );
}
