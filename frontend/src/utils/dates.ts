import { getLang } from '../i18n';

/**
 * Nomes de meses/dias e contas com datas, compartilhados pelo painel, Transações,
 * seletores de mês (topo e onboarding) e calendário de dias.
 * As datas ficam sempre no horário local (sem passar por UTC, para não "voltar um dia").
 *
 * Idioma (#17): MONTH_NAMES continua em português porque o mês escolhido no topo
 * ("Novembro 2026") é a chave interna das telas. O que aparece na tela sai das funções
 * abaixo (months(), monthYear(), displayMonth()…), que seguem o idioma escolhido.
 */

/** Chave interna do mês (não muda com o idioma). */
export const MONTH_NAMES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

const MONTHS_EN = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const WEEKDAYS_PT = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const WEEKDAYS_LONG_PT = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
const WEEKDAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const en = () => getLang() === 'en';

/** "Janeiro"… / "January"… */
export const months = () => (en() ? MONTHS_EN : MONTH_NAMES);

/** "janeiro"… no meio da frase (em inglês o mês continua com maiúscula: "January"). */
export const monthsLower = () => (en() ? MONTHS_EN : MONTH_NAMES.map((m) => m.toLowerCase()));

/** "Jan", "Fev"… / "Jan", "Feb"… */
export const monthsShort = () => months().map((m) => m.slice(0, 3));

/** "jan", "fev"… / "Jan", "Feb"… */
export const monthsShortLower = () => monthsLower().map((m) => m.slice(0, 3));

/** "Domingo", "Segunda"… / "Sunday", "Monday"… */
export const weekdays = () => (en() ? WEEKDAYS_EN : WEEKDAYS_PT);

/** "domingo", "segunda-feira"… / "Sunday", "Monday"… */
export const weekdaysLong = () => (en() ? WEEKDAYS_EN : WEEKDAYS_LONG_PT);

/** Iniciais do calendário: D S T Q Q S S / S M T W T F S. */
export const weekdayInitials = () => (en() ? ['S', 'M', 'T', 'W', 'T', 'F', 'S'] : ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']);

/** (10, 2026) → "novembro de 2026" / "November 2026" (mês começando em 0). */
export const monthYear = (m: number, y: number) => (en() ? `${MONTHS_EN[m]} ${y}` : `${monthsLower()[m]} de ${y}`);

/** (22, 11) → "22 de dezembro" / "December 22" (mês começando em 0). */
export const dayMonth = (d: number, m: number) => (en() ? `${MONTHS_EN[m]} ${d}` : `${d} de ${monthsLower()[m]}`);

/** "2027-01-26T03:00:00.000Z" → "26 de janeiro" / "January 26"; null se a data for inválida ou faltar. */
export const dayMonthFromIso = (iso?: string | null): string | null => {
  if (!iso) return null;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : dayMonth(d.getDate(), d.getMonth());
};

/** (22, 11) → "22/12" / "Dec 22" (dia e mês curtos; em inglês sem "12/22", que confunde). */
export const shortDayMonth = (d: number, m: number) =>
  en() ? `${MONTHS_EN[m].slice(0, 3)} ${d}` : `${String(d).padStart(2, '0')}/${String(m + 1).padStart(2, '0')}`;

/** Date → "segunda-feira, 22 de dezembro de 2026" / "Monday, December 22, 2026". */
export const fullDate = (date: Date) =>
  en()
    ? `${WEEKDAYS_EN[date.getDay()]}, ${MONTHS_EN[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`
    : `${WEEKDAYS_LONG_PT[date.getDay()]}, ${dayMonth(date.getDate(), date.getMonth())} de ${date.getFullYear()}`;

const two = (n: number) => String(n).padStart(2, '0');

/** Date → "aaaa-mm-dd". */
export const toIsoDate = (d: Date) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;

/** (2026, 10) → "2026-11" (mês começando em 0, como no Date). */
export const toIsoMonth = (year: number, month0: number) => `${year}-${two(month0 + 1)}`;

/** "aaaa-mm-dd" → Date local. */
export const fromIsoDate = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
};

/** "aaaa-mm" → { y, m } com o mês começando em 0. */
export const parseIsoMonth = (iso: string) => {
  const [y, m] = iso.split('-').map(Number);
  return { y, m: m - 1 };
};

export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

/** Soma meses mantendo o dia (31/jan + 1 mês = 28/fev). */
export const addMonths = (d: Date, n: number) => {
  const last = new Date(d.getFullYear(), d.getMonth() + n + 1, 0).getDate();
  return new Date(d.getFullYear(), d.getMonth() + n, Math.min(d.getDate(), last));
};

/** Chave interna do mês escolhido no topo: "Novembro 2026" (sempre em português). */
export const monthLabel = (d = new Date()) => `${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}`;

/** "novembro de 2026" / "November 2026". */
export const monthName = (d: Date) => monthYear(d.getMonth(), d.getFullYear());

/** "Novembro 2026" (do seletor do topo) → { y: 2026, m: 10 }. */
export function parseMonthLabel(label: string) {
  const [name, yearRaw] = label.split(' ');
  return { y: Number(yearRaw) || new Date().getFullYear(), m: Math.max(0, MONTH_NAMES.indexOf(name)) };
}

/** Chave "Novembro 2026" → texto na tela: "Novembro 2026" / "November 2026". */
export function displayMonth(label: string) {
  const { y, m } = parseMonthLabel(label);
  return `${months()[m]} ${y}`;
}

/** "Novembro 2026" → prefixo "2026-11", o mesmo para o mês anterior e os nomes (no idioma da tela). */
export function monthKeys(label: string) {
  const { y, m } = parseMonthLabel(label);
  const prev = m === 0 ? toIsoMonth(y - 1, 11) : toIsoMonth(y, m - 1);
  const lower = monthsLower();
  return { current: toIsoMonth(y, m), previous: prev, name: lower[m], prevName: lower[(m + 11) % 12] };
}
