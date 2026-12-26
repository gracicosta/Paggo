import { useState } from 'react';
import { centsToText, decimalSeparator, reaisToCents } from '../../utils/format';
import { useLang } from '../../i18n';
import styles from './AmountField.module.css';

export interface AmountFieldProps {
  id: string;
  /** Texto pequeno em cima do valor ("Quanto foi?", "Limite por mês"…). */
  label: string;
  /** Valor em centavos (4590 = R$ 45,90). */
  cents: number;
  onCentsChange: (cents: number) => void;
  /** Campo com erro: borda vermelha (a mensagem fica com a tela, no id de `describedBy`). */
  invalid?: boolean;
  describedBy?: string;
  autoFocus?: boolean;
  ref?: React.Ref<HTMLInputElement>;
}

/**
 * Campo grande de dinheiro ("R$ 150,00"). Digita-se em reais, como no onboarding:
 * "700" é R$ 700,00 e "45,90" é R$ 45,90. Em inglês: "45.90" (a vírgula do teclado também vale). Ao tocar, o valor fica selecionado (digitar troca o número);
 * ao sair do campo, ele volta formatado.
 * Usado no Registro rápido, no limite por categoria, nos boletos/assinaturas e no depósito das metas.
 */
export function AmountField({ id, label, cents, onCentsChange, invalid = false, describedBy, autoFocus, ref }: AmountFieldProps) {
  // Texto enquanto a pessoa digita (null = mostrando o valor formatado)
  const [typing, setTyping] = useState<string | null>(null);
  const lang = useLang();

  return (
    <label className={`${styles.box} ${invalid ? styles.invalid : ''}`} htmlFor={id}>
      <small>{label}</small>
      <span>
        <em>R$</em>
        <input
          ref={ref}
          id={id}
          inputMode="decimal"
          autoComplete="off"
          autoFocus={autoFocus}
          placeholder={`0${decimalSeparator()}00`}
          value={typing ?? (cents > 0 ? centsToText(cents) : '')}
          aria-invalid={invalid}
          aria-describedby={describedBy}
          onFocus={(e) => {
            setTyping(cents > 0 ? centsToText(cents) : '');
            const input = e.currentTarget;
            requestAnimationFrame(() => input.select());
          }}
          onBlur={() => setTyping(null)}
          onChange={(e) => {
            let clean: string;
            if (lang === 'en') {
              // Inglês: ponto ou vírgula nos centavos (o teclado brasileiro mostra vírgula)
              clean = e.target.value.replace(/[^\d.,]/g, '').slice(0, 13);
            } else {
              const [int = '', ...rest] = e.target.value.replace(/[^\d,]/g, '').split(',');
              clean = e.target.value.includes(',') ? `${int.slice(0, 9)},${rest.join('').slice(0, 2)}` : int.slice(0, 9);
            }
            setTyping(clean);
            onCentsChange(reaisToCents(clean));
          }}
        />
      </span>
    </label>
  );
}
