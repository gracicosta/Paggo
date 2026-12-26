import { getLang } from '../i18n';

/**
 * Formatação de dinheiro e porcentagem usada em todas as telas
 * (antes cada página tinha a sua cópia de `brl` e `pct`).
 * Segue o idioma escolhido (#17): "R$ 1.340,80" em português, "R$ 1,340.80" em inglês.
 */

const en = () => getLang() === 'en';
const locale = () => (en() ? 'en-US' : 'pt-BR');

/** Número no formato do idioma: 3500 → "3.500" / "3,500". */
export const formatNumber = (value: number, options?: Intl.NumberFormatOptions) => value.toLocaleString(locale(), options);

/** R$ 1.340,80 / R$ 1,340.80 — `digits` casas decimais (padrão 2). */
export const brl = (value: number, digits = 2) =>
  `R$ ${formatNumber(value, { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;

/** Saldo com sinal na frente: "− R$ 200,00" (o "R$ -200,00" do toLocaleString fica estranho). */
export const signedBrl = (value: number, digits = 2) => `${value < 0 ? '− ' : ''}${brl(Math.abs(value), digits)}`;

/** R$ 1.341 / R$ 1,341 (arredondado, para resumos). */
export const brlInt = (value: number) => `R$ ${formatNumber(Math.round(value))}`;

/** R$ 4,5 mil / R$ 4.5k a partir de mil reais; abaixo disso, R$ 980. */
export const brlShort = (value: number) =>
  value >= 1000
    ? `R$ ${formatNumber(value / 1000, { maximumFractionDigits: 1 })}${en() ? 'k' : ' mil'}`
    : brl(value, 0);

/** "1 boleto" / "3 boletos": número + palavra no singular ou no plural. */
export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** 0.234 → "23%" (sempre positivo: o sinal aparece na seta ▲/▼ ao lado). */
export const pct = (value: number) => `${Math.round(Math.abs(value) * 100)}%`;

/** Para a busca: ignora acentos e maiúsculas. */
export const normalize = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Centavos → texto do campo de valor: 4590 → "45,90" / "45.90". */
export const centsToText = (cents: number) => formatNumber(cents / 100, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/**
 * Texto digitado em reais → centavos.
 * Português: "700" → 70000; "45,9" → 4590; "1.200,50" → 120050 (ponto é milhar, vírgula separa os centavos).
 * Inglês: "45.90" e também "45,90" (teclado brasileiro) → 4590; "1,200.50" → 120050; "1,200" → 120000.
 * O último ponto ou vírgula com até 2 números depois dele separa os centavos; os outros são milhar.
 */
export const reaisToCents = (text: string) => {
  let int: string;
  let dec = '';
  if (en()) {
    const last = Math.max(text.lastIndexOf('.'), text.lastIndexOf(','));
    const after = last >= 0 ? text.slice(last + 1).replace(/\D/g, '') : '';
    if (last >= 0 && after.length <= 2) {
      int = text.slice(0, last);
      dec = after;
    } else {
      int = text;
    }
  } else {
    [int = '', dec = ''] = text.replace(/\./g, '').split(',');
  }
  return Number(int.replace(/\D/g, '') || 0) * 100 + Number(`${dec.replace(/\D/g, '')}00`.slice(0, 2));
};

/** Separador dos centavos no campo de valor: "," / ".". */
export const decimalSeparator = () => (en() ? '.' : ',');
