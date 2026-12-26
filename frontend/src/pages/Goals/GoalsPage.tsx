import { useState } from 'react';
import { motion } from 'motion/react';
import { LuLock, LuPlus } from 'react-icons/lu';
import { useMonthFinance } from '../../context/FinanceContext';
import { useGoals } from '../../hooks/useGoals';
import { useFontStep } from '../../hooks/useFontStep';
import { useToast } from '../../hooks/useToast';
import { PREMIUM_PRICE } from '../../data/plans';
import type { NewGoalInput } from '../../data/goalSummary';
import { brlInt } from '../../utils/format';
import { fade } from '../../components/animations/fade';
import { Modal } from '../../components/ui/Modal';
import { UndoToast } from '../Transactions/components/UndoToast';
import { GoalItem } from './components/GoalItem';
import { MoneyForm, type MoveMode } from './components/MoneyForm';
import { DoneGoalRow } from './components/DoneGoalRow';
import { NewGoalForm } from './components/NewGoalForm';
import { GoalDeleteConfirm } from './components/GoalDeleteConfirm';
import goalStyles from './Goals.module.css';
import styles from './GoalsSimple.module.css';
import { useT } from '../../i18n';
import { Rich } from '../../i18n/Rich';
import { goalsMsg as gm } from '../../i18n/messages/goals';
import { txCommonMsg as tc } from '../../i18n/messages/transactions';

const fadeIn = (i: number) => fade(i, 0.3);

/** Janelas: guardar/tirar dinheiro, criar meta, excluir meta ou aviso do Premium. */
type Dialog =
  | { mode: 'move'; id: number; move: MoveMode }
  | { mode: 'new' }
  | { mode: 'delete'; id: number }
  | { mode: 'premium' }
  | null;

export interface GoalsPageProps {
  /** Mês escolhido no topo ("Novembro 2026"). */
  month: string;
}

/**
 * Aba "Metas", versão simples (pensada para quem tem pouca familiaridade com apps):
 * um resumo em frases, um cartão grande por meta com dois botões (guardar / tirar)
 * e as metas já conquistadas no fim. Os dados vêm do hook useGoals, o mesmo do Dashboard.
 */
export function GoalsPage({ month }: GoalsPageProps) {
  const t = useT();
  const goals = useGoals(month);
  const { keys, totals, plan, canCreate, freeLimit } = goals;
  const { balance } = useMonthFinance(month);
  const font = useFontStep();
  const [toast, setToast, closeToast] = useToast<string>(() => 3500);
  const [dialog, setDialog] = useState<Dialog>(null);

  const { active, done } = totals;
  const viewOf = (id: number) => goals.views.find((g) => g.id === id);
  const monthInGoals = goals.views.reduce((s, g) => s + g.inMonth, 0);
  const freeBalance = Math.max(0, balance - monthInGoals);
  const percent = Math.min(100, Math.round(totals.progress * 100));
  const behind = totals.behind[0];
  const missing = Math.max(0, totals.planned - totals.inMonth);

  // ---------- Ações ----------
  const openMove = (id: number, move: MoveMode) => setDialog({ mode: 'move', id, move });

  const confirmMove = (id: number, move: MoveMode, amount: number) => {
    const g = viewOf(id);
    if (!g) return;
    if (move === 'deposit') {
      goals.deposit(id, amount);
      setToast(
        g.saved + amount >= g.target
          ? t(gm.complete, { name: g.title })
          : t(gm.saved, { value: brlInt(amount), name: g.title }),
      );
    } else {
      goals.withdraw(id, amount);
      setToast(t(gm.withdrawn, { value: brlInt(amount), name: g.title }));
    }
    setDialog(null);
  };

  const newGoal = () => setDialog(canCreate ? { mode: 'new' } : { mode: 'premium' });

  const createGoal = (input: NewGoalInput) => {
    const id = goals.create(input);
    if (id === null) {
      setDialog({ mode: 'premium' });
      return;
    }
    setDialog(null);
    setToast(t(gm.created, { name: input.title }));
  };

  const deleteGoal = (id: number) => {
    const g = viewOf(id);
    goals.remove(id);
    setDialog(null);
    if (g) setToast(t(gm.deleted, { name: g.title }));
  };

  const moving = dialog?.mode === 'move' ? viewOf(dialog.id) : undefined;

  return (
    <main className={styles.page} style={{ fontSize: `${font.fontSizePx}px` }}>
      <motion.section {...fadeIn(0)} className={styles.head}>
        <div>
          <h1 className={styles.title}>{t(gm.title)}</h1>
          <p className={styles.subtitle}>{t(gm.subtitle)}</p>
        </div>
        <button type="button" className={styles.btnMain} onClick={newGoal}>
          {canCreate ? <LuPlus size={22} aria-hidden="true" /> : <LuLock size={20} aria-hidden="true" />} {t(gm.newGoal)}
        </button>
      </motion.section>

      {/* ---------- Resumo em frases ---------- */}
      {active.length > 0 && (
        <motion.section {...fadeIn(1)} className={styles.summary} aria-label={t(gm.summary)}>
          <p className={styles.summaryBig}>
            <Rich msg={gm.savedSoFar} vars={{ value: brlInt(totals.saved) }} tags={{ b: (x) => <strong>{x}</strong> }} />
          </p>
          <p className={styles.summarySmall}>
            {t(active.length === 1 ? gm.ofOne : gm.ofMany, { value: brlInt(totals.target), n: active.length })}
          </p>
          <div className={styles.summaryBar} aria-hidden="true">
            <span style={{ width: `${percent}%` }} />
          </div>
          <p className={styles.summaryTip}>
            {behind
              ? t(gm.behind, { month: behind.missedMonth ?? t(gm.oneMonth), name: behind.title })
              : totals.planned > 0 && missing > 0
                ? t(gm.missing, { month: keys.name, value: brlInt(missing) })
                : totals.planned > 0
                  ? t(gm.allSaved, { month: keys.name })
                  : t(gm.whenYouCan)}
          </p>
        </motion.section>
      )}

      {/* ---------- Metas em andamento ---------- */}
      <section aria-labelledby="goals-title">
        <h2 id="goals-title" className={styles.sectionTitle}>
          {t(gm.inProgress)}
        </h2>
        {active.length ? (
          <div className={styles.list}>
            {active.map((g, i) => (
              <motion.div key={g.id} {...fadeIn(2 + i)}>
                <GoalItem
                  goal={g}
                  onDeposit={(id) => openMove(id, 'deposit')}
                  onWithdraw={(id) => openMove(id, 'withdraw')}
                  onDelete={(id) => setDialog({ mode: 'delete', id })}
                />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className={styles.empty}>
            <p>{t(gm.empty)}</p>
            <p>{t(gm.emptyHint)}</p>
            <button type="button" className={styles.btnMain} onClick={newGoal}>
              <LuPlus size={22} aria-hidden="true" /> {t(gm.firstGoal)}
            </button>
          </div>
        )}
        {!canCreate && plan !== 'premium' && (
          <p className={styles.note}>
            {t(gm.freeLimit, { n: freeLimit })}{' '}
            <button type="button" className={styles.link} onClick={() => setDialog({ mode: 'premium' })}>
              {t(gm.seePremium)}
            </button>
          </p>
        )}
      </section>

      {/* ---------- Conquistadas ---------- */}
      {done.length > 0 && (
        <section aria-labelledby="done-title">
          <h2 id="done-title" className={styles.sectionTitle}>
            {t(gm.done)}
          </h2>
          <ul className={`${goalStyles.doneList} ${styles.doneList}`}>
            {done.map((g) => (
              <DoneGoalRow key={g.id} goal={g} />
            ))}
          </ul>
        </section>
      )}

      <div className={styles.a11y} role="group" aria-label={t(tc.fontSize)}>
        {t(tc.fontSizeColon)}
        <button type="button" onClick={() => font.changeFont(-1)} disabled={!font.canDecrease} aria-label={t(tc.fontDown)}>
          A−
        </button>
        <button type="button" onClick={() => font.changeFont(1)} disabled={!font.canIncrease} aria-label={t(tc.fontUp)}>
          A+
        </button>
      </div>

      {dialog?.mode === 'move' && moving && (
        <Modal title={t(dialog.move === 'deposit' ? gm.deposit : gm.withdraw)} onClose={() => setDialog(null)}>
          <MoneyForm
            key={`${moving.id}-${dialog.move}`}
            goal={moving}
            mode={dialog.move}
            freeBalance={freeBalance}
            onConfirm={(amount) => confirmMove(moving.id, dialog.move, amount)}
            onCancel={() => setDialog(null)}
          />
        </Modal>
      )}

      {dialog?.mode === 'new' && (
        <Modal title={t(gm.newTitle)} onClose={() => setDialog(null)}>
          <NewGoalForm onSave={createGoal} onCancel={() => setDialog(null)} />
        </Modal>
      )}

      {dialog?.mode === 'delete' &&
        (() => {
          const g = viewOf(dialog.id);
          return g ? <GoalDeleteConfirm goal={g} onConfirm={() => deleteGoal(g.id)} onCancel={() => setDialog(null)} /> : null;
        })()}

      {dialog?.mode === 'premium' && (
        <Modal title={t(gm.premiumTitle)} size="sm" onClose={() => setDialog(null)}>
          <div className={styles.form}>
            <p className={styles.formLead}>
              <Rich msg={gm.premiumText} vars={{ n: freeLimit, price: PREMIUM_PRICE }} tags={{ b: (x) => <b>{x}</b> }} />
            </p>
            <p className={styles.formLead}>{t(gm.premiumSoon)}</p>
            <div className={styles.formActions}>
              <button type="button" className={styles.btnMain} onClick={() => setDialog(null)} data-autofocus>
                {t(gm.gotIt)}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {toast && <UndoToast text={toast} onClose={closeToast} />}
    </main>
  );
}
