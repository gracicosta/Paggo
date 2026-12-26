import React from 'react';
import { LuCircleAlert, LuCrown, LuLock, LuPencil, LuPlus, LuX } from 'react-icons/lu';
import { chartColors } from '../../../utils/palette';
import { Emo, StepTitle, type StepProps } from '../OnboardingUi';
import {
  FREE_CATEGORY_LIMITS,
  LIMIT_CATEGORIES,
  brlInt,
  monthSummary,
  suggestedLimit,
} from '../onboardingData';
import o from '../Onboarding.module.css';
import { formatNumber } from '../../../utils/format';
import { useT } from '../../../i18n';
import { Rich } from '../../../i18n/Rich';
import { billsStepMsg, limitsStepMsg as m } from '../../../i18n/messages/onboarding';
import { premiumMsg } from '../../../i18n/messages/premium';

/** Passo 5 (opcional): limite por categoria (3 no plano grátis) e como fica o mês. */
export const StepLimits: React.FC<StepProps> = ({ state, update, prefs, openPremium }) => {
  const t = useT();
  const limitsPremium = () => openPremium({ msg: premiumMsg.reasonLimits, vars: { n: FREE_CATEGORY_LIMITS } });
  const max = Math.max(500, Math.round((state.income * 0.5) / 50) * 50);
  const full = state.limits.length >= FREE_CATEGORY_LIMITS;
  const { fixed, limits, leftover } = monthSummary(state);
  const [cFixed, cLimits, cLeft, cNeg] = chartColors(prefs);

  const setValue = (id: string, value: number) =>
    update({ limits: state.limits.map((l) => (l.id === id ? { ...l, value: Math.max(0, Math.min(value, 999999)) } : l)), limitsTouched: true });

  const remove = (id: string) => update({ limits: state.limits.filter((l) => l.id !== id), limitsTouched: true });

  const add = (id: string) => {
    const cat = LIMIT_CATEGORIES.find((c) => c.id === id);
    if (!cat || full) return;
    update({ limits: [...state.limits, { id, value: suggestedLimit(cat, state.income) }], limitsTouched: true });
  };

  // Barra do mês: proporções sobre a renda (ou sobre o total, se passar da renda)
  const base = Math.max(state.income, fixed + limits, 1);
  const pct = (v: number) => `${(Math.max(v, 0) / base) * 100}%`;

  return (
    <>
      <StepTitle>{t(m.title)}</StepTitle>
      <p className={o.sub}>
        <Rich msg={m.sub} vars={{ income: brlInt(state.income) }} tags={{ b: (x) => <b>{x}</b> }} />
      </p>

      <ul className={o.lims} style={{ listStyle: 'none', padding: 0 }}>
        {LIMIT_CATEGORIES.map((cat) => {
          const limit = state.limits.find((l) => l.id === cat.id);

          if (limit) {
            const fill = `${Math.min(100, (limit.value / max) * 100)}%`;
            return (
              <li key={cat.id} className={`${o.card} ${o.lim}`}>
                <Emo emoji={cat.emoji} tone={cat.tone} dark={prefs.dark} />
                <strong className={o.limName} id={`lim-${cat.id}`}>
                  {cat.label}
                </strong>
                <div className={o.limActions}>
                  <label className={o.amt} title={t(m.typeValue)}>
                    R$
                    <input
                      inputMode="numeric"
                      // Toque seleciona o valor sugerido: digitar troca o número em vez de juntar com ele
                      onFocus={(e) => e.currentTarget.select()}
                      value={limit.value ? formatNumber(limit.value) : ''}
                      placeholder="0"
                      style={{ '--len': Math.max(1, formatNumber(limit.value).length) } as React.CSSProperties}
                      aria-label={t(m.limitOf, { name: cat.label })}
                      onChange={(e) => setValue(cat.id, Number(e.target.value.replace(/\D/g, '').slice(0, 6)) || 0)}
                    />
                    <LuPencil size={14} aria-hidden="true" />
                  </label>
                  <button type="button" className={o.iconBtn} onClick={() => remove(cat.id)} aria-label={t(m.removeOf, { name: cat.label })} title={t(m.remove)}>
                    <LuX size={16} />
                  </button>
                </div>
                <input
                  type="range"
                  className={o.slider}
                  min={0}
                  max={max}
                  step={10}
                  value={Math.min(limit.value, max)}
                  style={{ '--pct': fill } as React.CSSProperties}
                  aria-labelledby={`lim-${cat.id}`}
                  aria-valuetext={brlInt(limit.value)}
                  onChange={(e) => setValue(cat.id, Number(e.target.value))}
                />
              </li>
            );
          }

          return (
            <li key={cat.id}>
              <button
                type="button"
                className={`${o.card} ${o.lim} ${o.limOff} ${full ? o.locked : ''}`}
                onClick={() => (full ? limitsPremium() : add(cat.id))}
                aria-label={full ? t(billsStepMsg.lockedItem, { name: cat.label }) : t(m.createFor, { name: cat.label })}
              >
                <Emo emoji={cat.emoji} tone={cat.tone} dark={prefs.dark} />
                <strong className={o.limName}>{cat.label}</strong>
                {full ? (
                  <span className={o.lockT}>
                    <LuLock size={14} aria-hidden="true" /> Premium
                  </span>
                ) : (
                  <span className={o.addT}>
                    <LuPlus size={14} aria-hidden="true" /> {t(m.createLimit)}
                  </span>
                )}
                <span className={o.sug}>
                  {full ? t(m.inPremium) : t(m.suggestion, { value: brlInt(suggestedLimit(cat, state.income)) })}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className={o.prem}>
        <LuCrown size={18} aria-hidden="true" />
        <span>
          <Rich msg={m.free} vars={{ n: FREE_CATEGORY_LIMITS }} tags={{ b: (x) => <b>{x}</b> }} />
        </span>
        <button type="button" className={o.pbtn} onClick={() => openPremium()}>
          {t(premiumMsg.seePremium)}
        </button>
      </div>

      <section className={o.sec} aria-labelledby="onb-month">
        <h3 className={o.secT} id="onb-month">
          {t(m.month)}
        </h3>
        <div className={o.split} aria-hidden="true">
          <i style={{ width: pct(fixed), background: cFixed }} />
          <i style={{ width: pct(limits), background: cLimits }} />
          <i style={{ width: pct(leftover), background: cLeft }} />
        </div>
        <ul className={o.legend} aria-live="polite">
          <li>
            <span className={o.dot} style={{ background: cFixed }} aria-hidden="true" />
            {t(m.fixed)} <b>{brlInt(fixed)}</b>
          </li>
          <li>
            <span className={`${o.dot} ${o.dotSquare}`} style={{ background: cLimits }} aria-hidden="true" />
            {t(m.limits)} <b>{brlInt(limits)}</b>
          </li>
          <li>
            <span className={`${o.dot} ${o.dotDiamond}`} style={{ background: leftover < 0 ? cNeg : cLeft }} aria-hidden="true" />
            {t(leftover < 0 ? m.short : m.left)} <b>{brlInt(Math.abs(leftover))}</b>
          </li>
        </ul>
        {leftover < 0 && (
          <p className={`${o.note} ${o.warnNote}`} role="status">
            <LuCircleAlert size={15} aria-hidden="true" />
            {t(m.over)}
          </p>
        )}
      </section>
    </>
  );
};
