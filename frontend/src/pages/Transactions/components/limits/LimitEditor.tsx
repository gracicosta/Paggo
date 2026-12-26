import { useId, useState } from 'react';
import { LuCheck, LuMinus, LuPlus, LuSparkles, LuTrash2 } from 'react-icons/lu';
import { categoryById } from '../../../../data/transactionCategories';
import type { PaletteId } from '../../../../types/prefs';
import { brl, brlInt, pct } from '../../../../utils/format';
import { AmountField } from '../../../../components/ui/AmountField';
import { catColor } from '../../transactionUtils';
import { quickValues, suggestedLimit } from '../../limitUtils';
import txStyles from '../../Transactions.module.css';
import styles from '../../Limits.module.css';
import { Button } from '../../../../components/ui/Button';
import { useT } from '../../../../i18n';
import { Rich } from '../../../../i18n/Rich';
import { limitsMsg as lm, txCommonMsg as tc } from '../../../../i18n/messages/transactions';

export interface LimitEditorProps {
  categoryId: string;
  /** Limite atual (undefined = criando um limite novo). */
  limit?: number;
  /** Quanto já saiu na categoria no mês escolhido. */
  spent: number;
  /** Média dos últimos 3 meses na categoria (0 = sem histórico). */
  average: number;
  palette: PaletteId;
  dark: boolean;
  onSave: (limit: number) => void;
  /** Só na edição: tira o limite da categoria. */
  onRemove?: () => void;
  /** Na janela do celular: botão "Cancelar" no lugar do "Remover". */
  onCancel?: () => void;
  autoFocus?: boolean;
}

/** Passo dos botões − e +. */
const STEP = 50;

/**
 * Formulário do limite de uma categoria: valor com − e +, valores rápidos e uma sugestão
 * pela média dos últimos meses. Usado no cartão da direita (computador) e na janela (celular).
 */
export function LimitEditor({ categoryId, limit, spent, average, palette, dark, onSave, onRemove, onCancel, autoFocus }: LimitEditorProps) {
  const t = useT();
  const uid = useId();
  const cat = categoryById(categoryId);
  const Icon = cat.icon;
  const color = catColor(categoryId, palette, dark);
  const suggestion = suggestedLimit(average);
  const [cents, setCents] = useState(() => Math.round((limit ?? suggestion) * 100));
  const [tried, setTried] = useState(false);
  const value = cents / 100;
  const error = tried && cents <= 0 ? t(lm.limitError) : '';

  const step = (dir: 1 | -1) => setCents((c) => Math.max(0, (Math.round(c / 100 / STEP) + dir) * STEP * 100));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (cents > 0) onSave(value);
  };

  return (
    <form className={styles.editor} onSubmit={submit} noValidate>
      <div className={styles.editorWho}>
        <span className={styles.limitIcon} style={{ background: `${color}22`, color }} aria-hidden="true">
          <Icon size={19} />
        </span>
        <span>
          <b>{cat.label}</b>
          <small>
            {limit
              ? t(lm.usedOf, { spent: brl(spent), limit: brlInt(limit), pct: pct(spent / limit) })
              : spent > 0
                ? t(lm.spentThisMonth, { value: brl(spent) })
                : t(lm.noSpending)}
          </small>
        </span>
      </div>

      <div className={styles.stepper}>
        <button type="button" onClick={() => step(-1)} aria-label={t(lm.minus, { n: STEP })} disabled={cents <= 0}>
          <LuMinus size={18} />
        </button>
        <AmountField
          id={`${uid}-limit`}
          label={t(lm.perMonthLabel)}
          cents={cents}
          onCentsChange={setCents}
          invalid={!!error}
          describedBy={error ? `${uid}-err` : undefined}
          autoFocus={autoFocus}
        />
        <button type="button" onClick={() => step(1)} aria-label={t(lm.plus, { n: STEP })}>
          <LuPlus size={18} />
        </button>
      </div>
      {error && (
        <p id={`${uid}-err`} className={txStyles.errorText} role="alert">
          {error}
        </p>
      )}

      <p className={txStyles.label}>{t(lm.quickValues)}</p>
      <div className={styles.quickValues} role="group" aria-label={t(lm.quickValues)}>
        {quickValues(average, limit ?? 0).map((v) => (
          <button
            key={v}
            type="button"
            className={Math.round(value) === v ? styles.quickOn : ''}
            aria-pressed={Math.round(value) === v}
            onClick={() => setCents(v * 100)}
          >
            {brlInt(v)}
          </button>
        ))}
      </div>

      <p className={styles.hint}>
        <LuSparkles size={18} aria-hidden="true" />
        {average > 0 ? (
          <span>
            <Rich
              msg={lm.average}
              vars={{ avg: brlInt(average), name: cat.label.toLowerCase(), suggestion: brlInt(suggestion) }}
              tags={{ b: (x) => <b>{x}</b> }}
            />
          </span>
        ) : (
          <span>{t(lm.noHistory, { name: cat.label.toLowerCase() })}</span>
        )}
      </p>

      <div className={txStyles.formActions}>
        {onRemove ? (
          <Button variant="secondary" className={styles.btnRemove} onClick={onRemove}>
            <LuTrash2 size={17} /> {t(tc.remove)}
          </Button>
        ) : (
          onCancel && (
            <Button variant="secondary" onClick={onCancel}>
              {t(tc.cancel)}
            </Button>
          )
        )}
        <Button variant="primary" className={txStyles.btnSave} type="submit">
          <LuCheck size={18} /> {t(limit ? lm.saveLimit : lm.createLimit)}
        </Button>
      </div>
    </form>
  );
}
