import { useId, useState } from 'react';
import { LuCheck } from 'react-icons/lu';
import type { GoalView } from '../../../data/goalSummary';
import { brlInt } from '../../../utils/format';
import { AmountField } from '../../../components/ui/AmountField';
import styles from '../GoalsSimple.module.css';
import { useT } from '../../../i18n';
import { Rich } from '../../../i18n/Rich';
import { goalsMsg as gm } from '../../../i18n/messages/goals';
import { txCommonMsg as tc } from '../../../i18n/messages/transactions';

export type MoveMode = 'deposit' | 'withdraw';

export interface MoneyFormProps {
  goal: GoalView;
  mode: MoveMode;
  /** Saldo do mês que ainda não foi para nenhum cofrinho. */
  freeBalance: number;
  onConfirm: (amount: number) => void;
  onCancel: () => void;
}

/** Valores prontos para tocar: no guardar, 50 / 100 / o valor do mês; no tirar, 50 / 100 / tudo. */
function quickAmounts(goal: GoalView, mode: MoveMode) {
  const list = mode === 'deposit' ? [50, 100, goal.perMonth] : [50, 100, Math.floor(goal.saved)].filter((v) => v <= goal.saved);
  return [...new Set(list.filter((v) => v > 0))].sort((a, b) => a - b).slice(0, 3);
}

/** Guardar ou tirar dinheiro de uma meta: um campo, valores prontos e um botão grande. */
export function MoneyForm({ goal, mode, freeBalance, onConfirm, onCancel }: MoneyFormProps) {
  const t = useT();
  const uid = useId();
  const deposit = mode === 'deposit';
  const [cents, setCents] = useState(() => (deposit ? Math.min(goal.perMonth || 100, goal.left || 100) * 100 : 0));
  const [tried, setTried] = useState(false);
  const value = cents / 100;

  const error = !tried
    ? ''
    : cents <= 0
      ? t(gm.amountError)
      : !deposit && value > goal.saved
        ? t(gm.tooMuch, { value: brlInt(goal.saved) })
        : '';

  const after = Math.max(0, goal.saved + (deposit ? value : -value));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (cents <= 0 || (!deposit && value > goal.saved)) return;
    onConfirm(value);
  };

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <p className={styles.formLead}>
        <Rich msg={gm.todayHas} vars={{ name: goal.title, value: brlInt(goal.saved) }} tags={{ b: (x) => <b>{x}</b> }} />
      </p>

      <AmountField
        id={`${uid}-value`}
        label={t(deposit ? gm.howMuchSave : gm.howMuchTake)}
        cents={cents}
        onCentsChange={setCents}
        invalid={!!error}
        describedBy={error ? `${uid}-err` : undefined}
        autoFocus
      />
      {error && (
        <p id={`${uid}-err`} className={styles.error} role="alert">
          {error}
        </p>
      )}

      <div className={styles.quick} role="group" aria-label={t(gm.quickAmounts)}>
        {quickAmounts(goal, mode).map((v) => (
          <button key={v} type="button" aria-pressed={Math.round(value) === v} onClick={() => setCents(v * 100)}>
            {!deposit && v === Math.floor(goal.saved) ? t(gm.all, { value: brlInt(v) }) : brlInt(v)}
          </button>
        ))}
      </div>

      <p className={styles.formAfter} aria-live="polite">
        <Rich msg={gm.after} vars={{ after: brlInt(after), target: brlInt(goal.target) }} tags={{ b: (x) => <b>{x}</b> }} />
      </p>
      {deposit && value > freeBalance && (
        <p className={`${styles.status} ${styles.warn}`}>
          <span aria-hidden="true">!</span> {t(gm.overBalance, { value: brlInt(freeBalance) })}
        </p>
      )}

      <div className={styles.formActions}>
        <button type="button" className={styles.btnSoft} onClick={onCancel}>
          {t(tc.cancel)}
        </button>
        <button type="submit" className={styles.btnMain}>
          <LuCheck size={22} aria-hidden="true" /> {t(deposit ? gm.saveValue : gm.takeValue, { value: brlInt(value) })}
        </button>
      </div>
    </form>
  );
}
