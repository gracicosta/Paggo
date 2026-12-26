import React from 'react';
import { LuMoon, LuSun } from 'react-icons/lu';
import { CHART_PALETTES, FONT_STEP_NAMES, FONT_STEPS } from '../../../constants/palettes';
import type { PaletteId } from '../../../types/prefs';
import { Check, StepTitle, type StepProps } from '../OnboardingUi';
import o from '../Onboarding.module.css';
import { useT } from '../../../i18n';
import { Rich } from '../../../i18n/Rich';
import type { Msg } from '../../../i18n';
import { a11yStepMsg as a } from '../../../i18n/messages/onboarding';

const PALETTES: Array<{ id: PaletteId; name: Msg; hint: Msg }> = [
  { id: 'padrao', name: a.padrao, hint: a.padraoHint },
  { id: 'protan', name: a.protan, hint: a.protanHint },
  { id: 'tritan', name: a.tritan, hint: a.tritanHint },
  { id: 'contraste', name: a.contraste, hint: a.contrasteHint },
];

/** 4 tamanhos do design → posições em FONT_STEPS (A+ na barra ainda chega ao 5º, "máximo"). */
const SIZES = [
  { step: 0, name: FONT_STEP_NAMES[0], px: 15 },
  { step: 1, name: FONT_STEP_NAMES[1], px: 19 },
  { step: 2, name: FONT_STEP_NAMES[2], px: 24 },
  { step: 3, name: FONT_STEP_NAMES[3], px: 29 },
];

/**
 * Passo 2 (opcional): tema, cores dos gráficos e tamanho da letra. Tudo muda na hora.
 * O tipo de letra fica para a tela de Configurações (decisão da Dev, 25/11).
 */
export const StepAccessibility: React.FC<StepProps> = ({ prefs, onPrefsChange, firstName }) => {
  const t = useT();
  const sizeStep = Math.min(prefs.fontStep, 3);

  return (
    <>
      <StepTitle>{t(a.title)}</StepTitle>
      <p className={o.sub}>{t(a.sub)}</p>

      <fieldset className={o.sec}>
        <legend className={o.secT}>{t(a.look)}</legend>
        <div className={o.g2}>
          {[false, true].map((dark) => {
            const on = prefs.dark === dark;
            return (
              <button
                key={String(dark)}
                type="button"
                className={`${o.card} ${o.theme} ${on ? o.sel : ''}`}
                aria-pressed={on}
                onClick={() => onPrefsChange({ dark })}
              >
                {on && <Check />}
                <span className={`${o.mini} ${dark ? o.miniDark : o.miniLight}`} aria-hidden="true">
                  <span style={{ width: '50%', background: dark ? '#a78bfa' : '#6d28d9' }} />
                  <span style={{ width: '75%', background: dark ? '#2c2545' : '#e6e3f1' }} />
                  <span className={o.miniRow}>
                    <span style={{ background: dark ? '#2a1f4a' : '#ede9fe' }} />
                    <span style={{ background: dark ? '#173326' : '#dcfce7' }} />
                  </span>
                </span>
                <span className={o.themeName}>
                  {dark ? <LuMoon size={17} aria-hidden="true" /> : <LuSun size={17} aria-hidden="true" />}
                  {t(dark ? a.dark : a.light)}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset className={o.sec}>
        <legend className={o.secT}>
          <Rich msg={a.colors} tags={{ em: (x) => <em>{x}</em> }} />
        </legend>
        <div className={o.g4}>
          {PALETTES.map((p) => {
            const on = prefs.palette === p.id;
            return (
              <button
                key={p.id}
                type="button"
                className={`${o.card} ${o.pal} ${on ? o.sel : ''}`}
                aria-pressed={on}
                onClick={() => onPrefsChange({ palette: p.id })}
              >
                {on && <Check />}
                <span className={o.swatches} aria-hidden="true">
                  {CHART_PALETTES[p.id].light.map((c) => (
                    <i key={c} style={{ background: c }} />
                  ))}
                </span>
                {t(p.name)}
                <small>{t(p.hint)}</small>
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset className={o.sec}>
        <legend className={o.secT}>
          <Rich msg={a.size} tags={{ em: (x) => <em>{x}</em> }} />
        </legend>
        <div className={`${o.card} ${o.sizeBox}`}>
          <div className={o.sizes}>
            {SIZES.map((sz) => {
              const on = sizeStep === sz.step;
              return (
                <button
                  key={sz.step}
                  type="button"
                  className={`${o.sz} ${on ? o.szSel : ''}`}
                  aria-pressed={on}
                  onClick={() => onPrefsChange({ fontStep: sz.step })}
                >
                  <b style={{ fontSize: sz.px }} aria-hidden="true">
                    Aa
                  </b>
                  <small>{t(sz.name)}</small>
                </button>
              );
            })}
          </div>
          <div className={o.prev} aria-live="polite">
            <em>{t(a.preview)}</em>
            <span style={{ fontSize: `${Math.round(19 * FONT_STEPS[prefs.fontStep])}px` }}>
              {firstName ? t(a.previewName, { name: firstName }) : t(a.previewText)}
            </span>
          </div>
        </div>
      </fieldset>
    </>
  );
};
