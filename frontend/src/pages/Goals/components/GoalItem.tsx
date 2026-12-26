import { LuMinus, LuPlus } from 'react-icons/lu';
import type { GoalView } from '../../../data/goalSummary';
import { brlInt } from '../../../utils/format';
import { monthYear, parseIsoMonth } from '../../../utils/dates';
import styles from '../GoalsSimple.module.css';
import { tr, useT } from '../../../i18n';
import { goalsMsg as gm } from '../../../i18n/messages/goals';

export interface GoalItemProps {
  goal: GoalView;
  onDeposit: (id: number) => void;
  onWithdraw: (id: number) => void;
  onDelete: (id: number) => void;
}

/** "julho de 2027" */
function longMonth(key: string) {
  const { y, m } = parseIsoMonth(key);
  return monthYear(m, y);
}

/** Uma frase só, em linguagem simples, dizendo o que fazer com a meta. */
function nextStep(g: GoalView) {
  if (g.left <= 0) return tr(gm.reached);
  if (g.perMonth <= 0) return tr(gm.noDate);
  const value = brlInt(g.perMonth);
  return g.deadline ? tr(gm.perMonthUntil, { value, month: longMonth(g.deadline) }) : tr(gm.perMonth, { value });
}

/** Situação da meta em palavras, com símbolo (não depende só da cor). */
function statusOf(g: GoalView): { text: string; symbol: string; tone: 'ok' | 'warn' | 'info' } {
  if (g.status === 'behind') return { text: tr(gm.statusBehind, { month: g.missedMonth ?? tr(gm.oneMonth) }), symbol: '!', tone: 'warn' };
  if (g.status === 'onTrack') return { text: tr(gm.statusOnTrack), symbol: '✓', tone: 'ok' };
  if (g.status === 'starting') return { text: tr(gm.statusStarting), symbol: '•', tone: 'info' };
  return { text: tr(gm.statusNoDate), symbol: '•', tone: 'info' };
}

/**
 * Cartão simples de uma meta: nome, quanto já tem, barra grossa com %, uma frase do que fazer
 * e dois botões grandes (guardar / tirar). Excluir fica discreto, embaixo.
 */
export function GoalItem({ goal: g, onDeposit, onWithdraw, onDelete }: GoalItemProps) {
  const t = useT();
  const Icon = g.type.icon;
  const percent = Math.min(100, Math.round(g.progress * 100));
  const status = statusOf(g);

  return (
    <article className={styles.goal} style={{ '--goal-color': g.color } as React.CSSProperties} aria-labelledby={`goal-${g.id}`}>
      <header className={styles.goalHead}>
        <span className={styles.goalIcon} aria-hidden="true">
          <Icon size={26} />
        </span>
        <h3 id={`goal-${g.id}`} className={styles.goalName}>
          {g.title}
        </h3>
      </header>

      <p className={styles.amount}>
        <strong>{brlInt(g.saved)}</strong> <span>{t(gm.of, { value: brlInt(g.target) })}</span>
      </p>

      <div className={styles.bar} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} aria-label={t(gm.progressLabel, { pct: percent, name: g.title })}>
        <span style={{ width: `${percent}%` }} />
      </div>
      <p className={styles.barText}>
        <b>{percent}%</b> {g.left > 0 ? t(gm.left, { value: brlInt(g.left) }) : t(gm.goalComplete)}
      </p>

      <p className={styles.step}>{nextStep(g)}</p>
      <p className={`${styles.status} ${styles[status.tone]}`}>
        <span aria-hidden="true">{status.symbol}</span> {status.text}
      </p>

      <div className={styles.actions}>
        <button type="button" className={styles.btnMain} onClick={() => onDeposit(g.id)}>
          <LuPlus size={22} aria-hidden="true" /> {t(gm.deposit)}
        </button>
        <button type="button" className={styles.btnSoft} onClick={() => onWithdraw(g.id)} disabled={g.saved <= 0}>
          <LuMinus size={20} aria-hidden="true" /> {t(gm.withdraw)}
        </button>
      </div>
      <button type="button" className={styles.linkDanger} onClick={() => onDelete(g.id)}>
        {t(gm.deleteGoal)}
      </button>
    </article>
  );
}
