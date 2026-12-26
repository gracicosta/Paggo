import { useId, useState } from 'react';
import { LuCheck, LuSparkles } from 'react-icons/lu';
import { GOAL_TYPES, goalTypeById } from '../../../data/goalTypes';
import { deadlineIn, monthlyFor, shortMonth, type NewGoalInput } from '../../../data/goalSummary';
import { brlInt } from '../../../utils/format';
import { AmountField } from '../../../components/ui/AmountField';
import { RichText } from '../../../components/ui/RichText';
import { NewGoalPicker } from './NewGoalPicker';
import txStyles from '../../Transactions/Transactions.module.css';
import limStyles from '../../Transactions/Limits.module.css';
import styles from '../Goals.module.css';
import { Button } from '../../../components/ui/Button';
import { useT } from '../../../i18n';
import { goalsMsg as gm } from '../../../i18n/messages/goals';
import { txCommonMsg as tc } from '../../../i18n/messages/transactions';

/** Prazos rápidos, em meses. */
const MONTH_OPTIONS = [
  { months: 6, label: gm.months6 },
  { months: 12, label: gm.year1 },
  { months: 18, label: gm.months18 },
  { months: 24, label: gm.years2 },
  { months: 36, label: gm.years3 },
];

export interface NewGoalFormProps {
  /** Tipo já escolhido no atalho (pode trocar aqui dentro). */
  initialType?: string;
  onSave: (input: NewGoalInput) => void;
  onCancel: () => void;
}

/** Criar meta em 3 passos: o quê, quanto e até quando. Mostra quanto guardar por mês antes de salvar. */
export function NewGoalForm({ initialType = 'viagem', onSave, onCancel }: NewGoalFormProps) {
  const t = useT();
  const uid = useId();
  const first = goalTypeById(initialType) ?? GOAL_TYPES[0];
  const [typeId, setTypeId] = useState(first.id);
  const [title, setTitle] = useState(first.id === 'outra' ? '' : first.label);
  const [cents, setCents] = useState(first.amount * 100);
  const [months, setMonths] = useState(12);
  const [tried, setTried] = useState(false);

  const amount = cents / 100;
  const titleError = tried && !title.trim() ? t(gm.nameError) : '';
  const amountError = tried && cents <= 0 ? t(gm.goalAmountError) : '';

  const pickType = (id: string) => {
    const type = goalTypeById(id);
    if (!type) return;
    // Troca o nome e o valor sugeridos só se a pessoa ainda não mudou o nome
    const untouched = !title.trim() || GOAL_TYPES.some((g) => g.label === title);
    setTypeId(id);
    if (untouched) {
      setTitle(id === 'outra' ? '' : type.label);
      setCents(type.amount * 100);
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (!title.trim() || cents <= 0) return;
    onSave({ typeId, title: title.trim(), amount, months });
  };

  return (
    <form className={txStyles.form} onSubmit={submit} noValidate>
      <p className={txStyles.label}>{t(gm.what)}</p>
      <NewGoalPicker selected={typeId} types={GOAL_TYPES.map((g) => g.id)} onPick={pickType} />

      <label className={`${txStyles.metaField} ${styles.nameField} ${titleError ? styles.fieldBad : ''}`} htmlFor={`${uid}-title`}>
        {t(gm.name)}
        <input
          id={`${uid}-title`}
          value={title}
          maxLength={40}
          placeholder={t(gm.namePlaceholder)}
          aria-invalid={!!titleError}
          aria-describedby={titleError ? `${uid}-title-err` : undefined}
          onChange={(e) => setTitle(e.target.value)}
        />
      </label>
      {titleError && (
        <p id={`${uid}-title-err`} className={txStyles.errorText} role="alert">
          {titleError}
        </p>
      )}

      <AmountField
        id={`${uid}-amount`}
        label={t(gm.howMuch)}
        cents={cents}
        onCentsChange={setCents}
        invalid={!!amountError}
        describedBy={amountError ? `${uid}-amount-err` : undefined}
      />
      {amountError && (
        <p id={`${uid}-amount-err`} className={txStyles.errorText} role="alert">
          {amountError}
        </p>
      )}

      <p className={txStyles.label}>{t(gm.howLong)}</p>
      <div className={limStyles.quickValues} role="radiogroup" aria-label={t(gm.deadline)}>
        {MONTH_OPTIONS.map((o) => (
          <button
            key={o.months}
            type="button"
            role="radio"
            aria-checked={months === o.months}
            className={months === o.months ? limStyles.quickOn : ''}
            onClick={() => setMonths(o.months)}
          >
            {t(o.label)}
          </button>
        ))}
      </div>

      {amount > 0 && (
        <p className={limStyles.hint}>
          <LuSparkles size={18} aria-hidden="true" />
          <span>
            <RichText
              text={t(gm.plan, { value: brlInt(monthlyFor(amount, months)), when: shortMonth(deadlineIn(months)) })}
            />
          </span>
        </p>
      )}

      <div className={txStyles.formActions}>
        <Button variant="secondary" onClick={onCancel}>
          {t(tc.cancel)}
        </Button>
        <Button variant="primary" className={txStyles.btnSave} type="submit">
          <LuCheck size={18} /> {t(gm.create)}
        </Button>
      </div>
    </form>
  );
}
