import React from 'react';
import { LuCircleAlert, LuInfo } from 'react-icons/lu';
import { Check, Emo, StepTitle, type StepProps } from '../OnboardingUi';
import { INCOME_SOURCES, PAYDAYS, maskMoneyInt } from '../onboardingData';
import o from '../Onboarding.module.css';
import { formatNumber } from '../../../utils/format';
import { useT } from '../../../i18n';
import { Rich } from '../../../i18n/Rich';
import { incomeStepMsg as m } from '../../../i18n/messages/onboarding';
import { useFitColumns } from '../../../hooks/useFitColumns';

/** Passo 3 (obrigatório): renda do mês, de onde vem e o dia em que cai. */
export const StepIncome: React.FC<StepProps & { showError: boolean }> = ({ state, update, prefs, showError }) => {
  const t = useT();
  const sourcesRef = useFitColumns<HTMLDivElement>();
  const text = state.income ? formatNumber(state.income) : '';
  const bad = showError && state.income <= 0;

  const toggleSource = (id: string) =>
    update({
      incomeSources: state.incomeSources.includes(id)
        ? state.incomeSources.filter((s) => s !== id)
        : [...state.incomeSources, id],
    });

  return (
    <>
      <StepTitle>{t(m.title)}</StepTitle>
      <p className={o.sub}>{t(m.sub)}</p>

      <label className={`${o.money} ${bad ? o.moneyBad : ''}`} htmlFor="onb-income">
        <span className={o.rs} aria-hidden="true">
          R$
        </span>
        <input
          id="onb-income"
          className={o.moneyInput}
          inputMode="numeric"
          // Toque seleciona o valor sugerido: digitar troca o número em vez de juntar com ele
          onFocus={(e) => e.currentTarget.select()}
          autoComplete="off"
          placeholder="0"
          value={text}
          aria-label={t(m.label)}
          aria-invalid={bad}
          aria-describedby="onb-income-msg"
          onChange={(e) => update({ income: Number(maskMoneyInt(e.target.value).replace(/\D/g, '')) || 0 })}
        />
        <span className={o.perMonth}>{t(m.perMonth)}</span>
      </label>
      {bad ? (
        <p id="onb-income-msg" className={`${o.note} ${o.err}`} role="alert">
          <LuCircleAlert size={15} aria-hidden="true" />
          {t(m.error)}
        </p>
      ) : (
        <p id="onb-income-msg" className={o.note}>
          <LuInfo size={15} aria-hidden="true" />
          {t(m.hint)}
        </p>
      )}

      <fieldset className={o.sec}>
        <legend className={o.secT}>
          <Rich msg={m.sources} tags={{ em: (x) => <em>{x}</em> }} />
        </legend>
        <div ref={sourcesRef} className={`${o.g3} ${o.srcGrid}`}>
          {INCOME_SOURCES.map((src) => {
            const on = state.incomeSources.includes(src.id);
            return (
              <button
                key={src.id}
                type="button"
                className={`${o.card} ${o.src} ${on ? o.sel : ''}`}
                aria-pressed={on}
                onClick={() => toggleSource(src.id)}
              >
                {on && <Check />}
                <Emo emoji={src.emoji} tone={src.tone} dark={prefs.dark} />
                {src.label}
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset className={o.sec}>
        <legend className={o.secT}>{t(m.payday)}</legend>
        <div className={o.chips}>
          {PAYDAYS.map((day) => {
            const on = state.payday === day;
            return (
              <button
                key={String(day)}
                type="button"
                className={`${o.chip} ${on ? o.chipSel : ''}`}
                aria-pressed={on}
                onClick={() => update({ payday: on ? undefined : day })}
              >
                {day === null ? t(m.varies) : t(m.day, { n: day })}
              </button>
            );
          })}
        </div>
      </fieldset>
    </>
  );
};
