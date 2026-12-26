import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LuArrowLeft, LuArrowRight, LuCheck, LuChevronRight, LuClock, LuShield } from 'react-icons/lu';
import { useAuth } from '../../context/AuthContext';
import { pageClassName } from '../Auth/authPrefs';
import { FONT_STEPS } from '../../constants/palettes';
import { usePrefs } from '../../hooks/usePrefs';
import { useOnboardingDraft } from '../../hooks/useOnboardingDraft';
import { clearDraft } from '../../services/onboardingDraftService';
import logo from '../../assets/images/paggo-logo.png';
import styles from '../Auth/AuthPage.module.css';
import o from './Onboarding.module.css';
import { type StepProps } from './OnboardingUi';
import { PremiumDialog } from '../../components/premium/PremiumDialog';
import type { PremiumReason } from '../../components/premium/premiumContext';
import {
  REQUIRED_STEP,
  STEPS,
  TOTAL_STEPS,
  buildAiPlan,
  defaultLimits,
  toFinancialProfile,
  type OnboardingState,
} from './onboardingData';
import { StepWelcome } from './steps/StepWelcome';
import { StepAccessibility } from './steps/StepAccessibility';
import { StepIncome } from './steps/StepIncome';
import { StepBills } from './steps/StepBills';
import { StepLimits } from './steps/StepLimits';
import { StepGoal } from './steps/StepGoal';
import { StepPlan } from './steps/StepPlan';
import { legalHref } from '../Legal/legalRoute';
import { useT, type Msg } from '../../i18n';
import { Rich } from '../../i18n/Rich';
import { onbMsg as m } from '../../i18n/messages/onboarding';
import { commonMsg as c } from '../../i18n/messages/common';
import { LanguageLinks } from '../../components/ui/LanguageLinks';

/** Texto do botão principal de cada passo (design aprovado). */
const NEXT_LABEL: Record<number, Msg> = {
  1: m.start,
  6: m.createPlan,
  7: m.openDashboard,
};

/**
 * Onboarding em 7 passos (design aprovado em design/onboarding/).
 *  1 Boas-vindas · 2 Acessibilidade* · 3 Renda (obrigatório) · 4 Contas fixas e assinaturas*
 *  5 Limites por categoria* · 6 Primeira meta* · 7 Plano da IA + prévia do painel
 *  (* = tem "Pular")
 * Abre logo depois do cadastro (App.tsx mostra esta tela enquanto user.isConfigured for false).
 * As respostas ficam num rascunho no navegador: recarregar a página não perde nada.
 */
export const OnboardingPage: React.FC = () => {
  const t = useT();
  const { user, saveFinancialProfile, logout } = useAuth();
  const userId = user?.id ?? 'anon';
  const firstName = (user?.name ?? '').trim().split(/\s+/)[0] ?? '';

  // Preferências (passo 2) e respostas (rascunho) já se salvam sozinhas no navegador
  const { prefs, updatePrefs } = usePrefs();
  const [state, setState] = useOnboardingDraft(userId);
  const [incomeError, setIncomeError] = useState(false);
  const [premium, setPremium] = useState<{ reason?: PremiumReason } | null>(null);

  const { step } = state;
  const prevStep = useRef(step);
  const meta = STEPS[step - 1];

  // Ao trocar de passo: sobe a página e leva o foco ao título (o leitor de tela anuncia o passo).
  // Compara com o passo anterior (e não com "primeira vez") para funcionar também no StrictMode.
  useEffect(() => {
    if (prevStep.current === step) return;
    prevStep.current = step;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    document.getElementById('onb-title')?.focus({ preventScroll: true });
  }, [step]);

  const closePremium = useCallback(() => setPremium(null), []);
  const update = useCallback((next: Partial<OnboardingState>) => setState((s) => ({ ...s, ...next })), [setState]);

  // O plano é gerado uma vez ao chegar no passo 7 (e refeito se a pessoa voltar e mudar algo)
  const plan = useMemo(() => (step === TOTAL_STEPS ? buildAiPlan(state) : []), [step, state]);

  const goTo = (target: number, extra: Partial<OnboardingState> = {}) => {
    setState((s) => {
      const next = { ...s, ...extra, step: target };
      // Limites: na primeira vez, sugere 3 categorias pela renda
      if (target === 5 && !next.limitsTouched) next.limits = defaultLimits(next.income);
      return next;
    });
  };

  const handleNext = () => {
    if (step === REQUIRED_STEP && state.income <= 0) {
      setIncomeError(true);
      document.getElementById('onb-income')?.focus();
      return;
    }
    if (step === TOTAL_STEPS) {
      finish();
      return;
    }
    goTo(step + 1, { skipped: state.skipped.filter((n) => n !== step) });
  };

  /** "Pular": deixa o passo em branco (nada é inventado) e segue. */
  const handleSkip = () => {
    const cleared: Partial<OnboardingState> =
      step === 4
        ? { bills: [], subscriptions: [] }
        : step === 5
          ? { limits: [], limitsTouched: true }
          : step === 6
            ? { goalId: null, goalName: '', goalAmount: 0 }
            : {};
    goTo(step + 1, { ...cleared, skipped: [...new Set([...state.skipped, step])] });
  };

  const finish = () => {
    void saveFinancialProfile(toFinancialProfile(state, buildAiPlan(state)));
    clearDraft(userId);
  };

  const stepProps: StepProps = {
    state,
    update,
    prefs,
    onPrefsChange: updatePrefs,
    openPremium: (reason) => setPremium({ reason }),
    firstName,
  };

  const tagDesktop = meta.optional ? (
    <button type="button" className={o.skip} onClick={handleSkip}>
      {t(m.skip)} <LuChevronRight size={16} strokeWidth={2.4} aria-hidden="true" />
    </button>
  ) : step === REQUIRED_STEP ? (
    <span className={o.req}>{t(m.required)}</span>
  ) : null;

  const bars = (
    <>
      {STEPS.map((s) => (
        <i key={s.n} className={s.n <= step ? o.barOn : ''} />
      ))}
    </>
  );

  return (
    <div
      className={pageClassName(
        prefs,
        [o.onb, prefs.dark ? o.dark : '', prefs.contrast ? o.highContrast : ''].filter(Boolean).join(' '),
      )}
      style={{ '--fs': FONT_STEPS[prefs.fontStep] } as React.CSSProperties}
    >
      {/* ------------------------- Painel roxo (desktop) ------------------------- */}
      <aside className={`${styles.hero} ${o.hero}`}>
        <img src={logo} alt="Paggo" className={styles.logo} style={{ alignSelf: 'flex-start' }} />
        <h1 className={`${styles.heroTitle} ${o.heroTitle}`}>
          {t(m.heroTitle1)}
          <br />
          <span className={styles.heroTitleAccent}>{t(m.heroTitle2)}</span>
        </h1>
        <p className={styles.heroText}>
          {t(m.heroText)}
        </p>
        <span className={o.time}>
          <LuClock size={16} aria-hidden="true" /> {t(m.time)}
        </span>
        <ol className={o.steps} aria-label={t(m.steps)}>
          {STEPS.map((s) => {
            const done = s.n < step;
            const cur = s.n === step;
            const content = (
              <>
                <b aria-hidden="true">{done ? <LuCheck size={15} strokeWidth={3} /> : s.n}</b>
                <span>
                  {s.name}
                  <span className="sr-only">{done ? t(m.stepDone) : cur ? t(m.stepCurrent) : ''}</span>
                </span>
                {s.optional && <i className={o.optTag}>{t(m.optional)}</i>}
              </>
            );
            return (
              <li key={s.n} className={done ? o.stepDone : cur ? o.stepCurrent : ''} aria-current={cur ? 'step' : undefined}>
                {done ? (
                  // Passo já feito: clicar volta para ele, com tudo preenchido
                  <button type="button" className={o.stepBtn} onClick={() => goTo(s.n)} title={t(m.backTo, { name: s.name })}>
                    {content}
                  </button>
                ) : (
                  content
                )}
              </li>
            );
          })}
        </ol>
        <ul className={`${styles.heroBadges} ${o.heroBadges}`}>
          <li>
            <span aria-hidden="true">✏️</span> <Rich msg={m.badgeChange} tags={{ b: (x) => <strong>{x}</strong> }} />
          </li>
          <li>
            <span aria-hidden="true">🔒</span> <Rich msg={m.badgeData} tags={{ b: (x) => <strong>{x}</strong> }} />
          </li>
        </ul>
      </aside>

      {/* ------------------------- Cabeçalho roxo (celular) ------------------------- */}
      <header className={o.mHead}>
        <div className={o.mTop}>
          <img src={logo} alt="Paggo" className={`${styles.logo} ${o.mLogo}`} />
        </div>
        <div className={o.mStep}>
          <span>
            {t(m.stepOf, { n: step, total: TOTAL_STEPS, name: meta.name })}
          </span>
          {meta.optional ? (
            <button type="button" className={o.skip} onClick={handleSkip}>
              {t(m.skip)} <LuChevronRight size={16} strokeWidth={2.4} aria-hidden="true" />
            </button>
          ) : step === REQUIRED_STEP ? (
            <span className={o.mReq}>{t(m.required)}</span>
          ) : null}
        </div>
        <div className={o.mBars} aria-hidden="true">
          {bars}
        </div>
      </header>

      {/* ------------------------------ Conteúdo ------------------------------ */}
      <main className={`${styles.formSide} ${o.formSide}`}>
        <div className={o.wrap}>
          <div className={o.progress}>
            <span className={o.progressLabel}>
              <Rich msg={m.stepOfShort} vars={{ n: step, total: TOTAL_STEPS }} tags={{ b: (x) => <b>{x}</b> }} />
            </span>
            <div className={o.bars} aria-hidden="true">
              {bars}
            </div>
            {tagDesktop}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleNext();
            }}
            noValidate
            aria-labelledby="onb-title"
          >
            {step === 1 && <StepWelcome {...stepProps} />}
            {step === 2 && <StepAccessibility {...stepProps} />}
            {step === 3 && <StepIncome {...stepProps} showError={incomeError} />}
            {step === 4 && <StepBills {...stepProps} />}
            {step === 5 && <StepLimits {...stepProps} />}
            {step === 6 && <StepGoal {...stepProps} />}
            {step === 7 && <StepPlan {...stepProps} plan={plan} />}

            <div className={o.btns}>
              {step > 1 ? (
                <button type="button" className={o.back} onClick={() => goTo(step - 1)}>
                  <LuArrowLeft size={18} strokeWidth={2.2} aria-hidden="true" /> {t(m.back)}
                </button>
              ) : (
                // Passo 1: volta para a tela inicial (login). O rascunho fica salvo e
                // o onboarding continua de onde parou quando a pessoa entrar de novo.
                <button
                  type="button"
                  className={o.back}
                  onClick={logout}
                  aria-label={t(m.backHome)}
                  title={t(m.backHome)}
                >
                  <LuArrowLeft size={18} strokeWidth={2.2} aria-hidden="true" /> {t(m.back)}
                </button>
              )}
              <button type="submit" className={o.submit}>
                {t(NEXT_LABEL[step] ?? m.continue)} <LuArrowRight size={20} strokeWidth={2.2} aria-hidden="true" />
              </button>
            </div>
          </form>
        </div>

        <footer className={`${styles.footer} ${o.footer}`}>
          <LuShield size={15} aria-hidden="true" />
          <span>{t(m.protected)}</span>
          <span aria-hidden="true">·</span>
          <a href={legalHref('termos')}>{t(c.terms)}</a>
          <span aria-hidden="true">·</span>
          <a href={legalHref('privacidade')}>{t(c.privacy)}</a>
          <LanguageLinks className={styles.footerLang} />
        </footer>
      </main>

      {premium && <PremiumDialog reason={premium.reason} onClose={closePremium} />}
    </div>
  );
};
