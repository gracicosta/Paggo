import React from 'react';
import { LuClock } from 'react-icons/lu';
import { Emo, StepTitle, type StepProps } from '../OnboardingUi';
import { TOTAL_STEPS } from '../onboardingData';
import o from '../Onboarding.module.css';
import { useT } from '../../../i18n';
import { welcomeStepMsg as w } from '../../../i18n/messages/onboarding';

const FEATURES = [
  { emoji: '📊', tone: 'p', title: w.f1Title, text: w.f1Text },
  { emoji: '🎯', tone: 'g', title: w.f2Title, text: w.f2Text },
  { emoji: '✨', tone: 'y', title: w.f3Title, text: w.f3Text },
] as const;

/** Passo 1: boas-vindas e o que o Paggo faz. */
export const StepWelcome: React.FC<StepProps> = ({ prefs, firstName }) => {
  const t = useT();
  return (
    <>
      <div className={o.hi}>
        <span className={o.wave} aria-hidden="true">
          👋
        </span>
        <StepTitle>{firstName ? t(w.hiName, { name: firstName }) : t(w.hi)}</StepTitle>
      </div>
      <p className={o.sub}>{t(w.sub)}</p>

      <ul className={o.feat}>
        {FEATURES.map((f) => (
          <li key={f.title.pt} className={o.card}>
            <Emo emoji={f.emoji} tone={f.tone} dark={prefs.dark} />
            <div>
              <h3>{t(f.title)}</h3>
              <p>{t(f.text)}</p>
            </div>
          </li>
        ))}
      </ul>

      <div className={o.peek}>
        <LuClock size={20} aria-hidden="true" />
        <div>
          <b>{t(w.steps, { n: TOTAL_STEPS })}</b>
          {t(w.stepsText)}
        </div>
      </div>
    </>
  );
};
