import React from 'react';
import { LuCheck } from 'react-icons/lu';
import type { Prefs } from '../../types/prefs';
import { TONES, type OnboardingState, type Tone } from './onboardingData';
import type { PremiumReason } from '../../components/premium/premiumContext';
import o from './Onboarding.module.css';

/** O que cada passo recebe do OnboardingPage. */
export interface StepProps {
  state: OnboardingState;
  update: (next: Partial<OnboardingState>) => void;
  prefs: Prefs;
  onPrefsChange: (next: Partial<Prefs>) => void;
  /** Abre a janela do Premium (#23), com o motivo ("Você já tem 3 assinaturas…"). */
  openPremium: (reason?: PremiumReason) => void;
  firstName: string;
}

/** Quadradinho colorido com emoji. */
export const Emo: React.FC<{ emoji: string; tone: Tone; dark: boolean }> = ({ emoji, tone, dark }) => (
  <span className={o.emo} style={{ background: TONES[tone][dark ? 'dark' : 'light'] }} aria-hidden="true">
    {emoji}
  </span>
);

/** Bolinha com ✓ dos cartões selecionados (a seleção não depende só da cor). */
export const Check: React.FC = () => (
  <span className={o.check} aria-hidden="true">
    <LuCheck size={13} strokeWidth={3} />
  </span>
);

/** Título do passo: o OnboardingPage leva o foco até ele ao trocar de passo (o leitor de tela anuncia). */
export const StepTitle: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <h2 className={o.title} tabIndex={-1} id="onb-title">
    {children}
  </h2>
);
