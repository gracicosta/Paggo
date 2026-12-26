import type { IconType } from 'react-icons';
import { LuGraduationCap, LuPiggyBank, LuPlus, LuShieldCheck } from 'react-icons/lu';
import { FaCarSide, FaHouseChimney, FaRing } from 'react-icons/fa6';
import { PiAirplaneTiltFill } from 'react-icons/pi';
import type { PiggyBankItemModel } from '../types/auth';
import { tr } from '../i18n';
import { goalTypeMsg, goalVerbMsg } from '../i18n/messages/goals';

export interface GoalTypeInfo {
  id: string;
  label: string;
  emoji: string;
  /** Valor sugerido para a meta. */
  amount: number;
  /** "você viaja em…", "sua reserva fica pronta em…" */
  verb: string;
  color: string;
  icon: IconType;
}

/** Tipos de meta. Usados no passo 6 do onboarding, na aba Metas e no cartão "Cofrinhos" do Dashboard. */
/** Tipo com nome e frase lidos na hora (seguem o idioma; o que fica salvo é o id). */
const goalType = (
  id: keyof typeof goalVerbMsg,
  emoji: string,
  amount: number,
  color: string,
  icon: IconType,
): GoalTypeInfo => ({
  id,
  get label() {
    return tr(goalTypeMsg[id]);
  },
  emoji,
  amount,
  get verb() {
    return tr(goalVerbMsg[id]);
  },
  color,
  icon,
});

export const GOAL_TYPES: GoalTypeInfo[] = [
  goalType('viagem', '✈️', 4000, '#7C3AED', PiAirplaneTiltFill),
  goalType('reserva', '🛟', 6000, '#22C55E', LuShieldCheck),
  goalType('casa', '🏡', 30000, '#6D28D9', FaHouseChimney),
  goalType('carro', '🚗', 15000, '#F97316', FaCarSide),
  goalType('estudos', '🎓', 3000, '#F59E0B', LuGraduationCap),
  goalType('casamento', '💍', 20000, '#E11D48', FaRing),
  goalType('guardar', '🐷', 2000, '#0F766E', LuPiggyBank),
  goalType('outra', '➕', 1000, '#7C3AED', LuPlus),
];

/** Tipos mostrados no atalho "Nova meta" da aba Metas (os outros aparecem dentro do formulário). */
export const QUICK_GOAL_TYPES = ['viagem', 'reserva', 'casa', 'carro', 'estudos', 'outra'];

const OTHER = GOAL_TYPES[GOAL_TYPES.length - 1];

export const goalTypeById = (id: string | undefined) => GOAL_TYPES.find((g) => g.id === id);

/** Tipo de um cofrinho: o salvo em `iconType` ou, em cofrinhos antigos, adivinhado pelo nome. */
export function goalTypeOf(goal: Pick<PiggyBankItemModel, 'iconType' | 'title'>): GoalTypeInfo {
  const saved = goalTypeById(goal.iconType);
  if (saved) return saved;
  const t = goal.title.toLowerCase();
  const guess = (id: string) => goalTypeById(id) ?? OTHER;
  // Nomes em português e em inglês (quem usa o app em inglês escreve "Trip", "Car"…)
  // (em inglês só palavras inteiras: "car" não pode casar com "cartão")
  const has = (...words: string[]) => words.some((w) => t.includes(w));
  const hasWord = (...words: string[]) => words.some((w) => new RegExp(`\\b${w}\\b`).test(t));
  if (has('viagem', 'férias') || hasWord('trip', 'travel', 'vacation')) return guess('viagem');
  if (has('reserva', 'emergência', 'emergencia') || hasWord('emergency')) return guess('reserva');
  if (has('casa', 'apê', 'apartamento', 'imóvel', 'moradia') || hasWord('house', 'home', 'apartment')) return guess('casa');
  if (has('carro', 'moto') || hasWord('car', 'motorbike')) return guess('carro');
  if (has('estudo', 'curso', 'faculdade') || hasWord('study', 'studies', 'course', 'college', 'school')) return guess('estudos');
  if (has('casamento') || hasWord('wedding')) return guess('casamento');
  return guess('guardar');
}
