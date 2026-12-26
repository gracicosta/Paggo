import React from 'react';
import { LuCircleAlert } from 'react-icons/lu';
import { chartColors } from '../../../utils/palette';
import { Check, Emo, StepTitle, type StepProps } from '../OnboardingUi';
import { MonthPicker } from '../MonthPicker';
import {
  GOALS,
  GOAL_MONTHS,
  brlInt,
  goalEndDate,
  isoMonthAhead,
  monthName,
  monthSummary,
  monthsUntil,
} from '../onboardingData';
import o from '../Onboarding.module.css';
import { formatNumber } from '../../../utils/format';
import { useT } from '../../../i18n';
import { Rich } from '../../../i18n/Rich';
import { goalStepMsg as m } from '../../../i18n/messages/onboarding';
import { useFitColumns } from '../../../hooks/useFitColumns';

/** Passo 6 (opcional): primeira meta, quanto precisa e em quanto tempo. */
export const StepGoal: React.FC<StepProps> = ({ state, update, prefs }) => {
  const t = useT();
  const goalsRef = useFitColumns<HTMLDivElement>();
  const goal = GOALS.find((g) => g.id === state.goalId);
  const { leftover, goalMonthly } = monthSummary(state);
  const [cMain, , , cNeg] = chartColors(prefs);
  const fits = goalMonthly <= Math.max(leftover, 0);
  const share = leftover > 0 ? Math.min(100, Math.round((goalMonthly / leftover) * 100)) : 100;

  const pick = (id: string) => {
    if (state.goalId === id) {
      update({ goalId: null });
      return;
    }
    const g = GOALS.find((x) => x.id === id)!;
    // Ao trocar de meta, sugere nome e valor (sem apagar o que a pessoa já digitou para a mesma meta)
    update({ goalId: id, goalName: id === 'outra' ? '' : g.label, goalAmount: g.amount });
  };

  return (
    <>
      <StepTitle>{t(m.title)}</StepTitle>
      <p className={o.sub}>{t(m.sub)}</p>

      <div ref={goalsRef} className={o.goals} role="group" aria-label={t(m.type)}>
        {GOALS.map((g) => {
          const on = state.goalId === g.id;
          return (
            <button
              key={g.id}
              type="button"
              className={`${o.card} ${o.goal} ${on ? o.sel : ''}`}
              aria-pressed={on}
              onClick={() => pick(g.id)}
            >
              {on && <Check />}
              <Emo emoji={g.emoji} tone={g.tone} dark={prefs.dark} />
              {g.label}
            </button>
          );
        })}
      </div>

      {goal && (
        <>
          <div className={o.fields}>
            <div className={o.field}>
              <label htmlFor="onb-goal-name">{t(m.name)}</label>
              <div className={o.box}>
                <input
                  id="onb-goal-name"
                  value={state.goalName}
                  maxLength={40}
                  placeholder={goal.id === 'outra' ? t(m.otherPlaceholder) : t(m.placeholder, { type: goal.label })}
                  onChange={(e) => update({ goalName: e.target.value })}
                />
              </div>
            </div>
            <div className={o.field}>
              <label htmlFor="onb-goal-amount">{t(m.amount)}</label>
              <div className={o.box}>
                <span className={o.pref} aria-hidden="true">
                  R$
                </span>
                <input
                  id="onb-goal-amount"
                  inputMode="numeric"
                  // Toque seleciona o valor sugerido: digitar troca o número em vez de juntar com ele
                  onFocus={(e) => e.currentTarget.select()}
                  value={state.goalAmount ? formatNumber(state.goalAmount) : ''}
                  placeholder="0"
                  onChange={(e) => update({ goalAmount: Number(e.target.value.replace(/\D/g, '').slice(0, 8)) || 0 })}
                />
              </div>
            </div>
          </div>

          <fieldset className={o.sec} style={{ marginTop: 14 }}>
            <legend className={o.secT}>{t(m.when)}</legend>
            <div className={o.chips}>
              {GOAL_MONTHS.map((gm) => {
                const on = !state.goalDate && state.goalMonths === gm.months;
                return (
                  <button
                    key={gm.months}
                    type="button"
                    className={`${o.chip} ${on ? o.chipSel : ''}`}
                    aria-pressed={on}
                    onClick={() => update({ goalMonths: gm.months, goalDate: null })}
                  >
                    {t(gm.label)}
                  </button>
                );
              })}
              <MonthPicker
                value={state.goalDate}
                min={isoMonthAhead(2)}
                onChange={(v) => (v ? update({ goalDate: v, goalMonths: monthsUntil(v) }) : update({ goalDate: null, goalMonths: 12 }))}
              />
            </div>
          </fieldset>

          {state.goalAmount > 0 && (
            <div className={`${o.card} ${o.result}`} aria-live="polite">
              <div
                className={o.ring}
                style={{ background: `conic-gradient(${fits ? cMain : cNeg} 0 ${share}%, var(--border) ${share}% 100%)` }}
                aria-hidden="true"
              >
                <span>{state.goalMonths}x</span>
              </div>
              <p>
                <Rich msg={m.saving} vars={{ value: brlInt(goalMonthly) }} tags={{ big: (x) => <b className={o.big}>{x}</b> }} />
                <br />
                {goal.verb} <b>{monthName(goalEndDate(state.goalMonths))}</b>.{' '}
                {fits ? (
                  <>{t(m.fits, { value: brlInt(leftover) })}</>
                ) : (
                  <span className={o.warnNote}>
                    <LuCircleAlert size={14} aria-hidden="true" style={{ display: 'inline-block', verticalAlign: '-2px' }} />{' '}
                    {leftover > 0
                      ? t(m.tooMuch, { value: brlInt(leftover) })
                      : t(m.nothingLeft)}
                  </span>
                )}
              </p>
            </div>
          )}
        </>
      )}
    </>
  );
};
