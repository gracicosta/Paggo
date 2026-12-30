import { useState } from 'react';
import { LuCheck, LuTrash2 } from 'react-icons/lu';
import type { FixedBillItem } from '../../../../types/auth';
import { expenseCategories } from '../../../../data/transactionCategories';
import { AmountField } from '../../../../components/ui/AmountField';
import { SelectMenu } from '../../../../components/ui/SelectMenu';
import { DayField } from './DayField';
import txStyles from '../../Transactions.module.css';
import styles from '../../Bills.module.css';
import { Button } from '../../../../components/ui/Button';
import { useT } from '../../../../i18n';
import { Rich } from '../../../../i18n/Rich';
import { billsMsg as bm, txCommonMsg as tc } from '../../../../i18n/messages/transactions';

export interface BillFormProps {
  /** Sem boleto = cadastro novo. */
  bill?: FixedBillItem;
  onSave: (data: Pick<FixedBillItem, 'title' | 'value' | 'dueDay' | 'category'>) => void;
  onRemove?: () => void;
  onCancel: () => void;
}

/** Lido na hora: o nome das categorias segue o idioma, e as criadas pela pessoa (#24) aparecem junto. */
const categoryOptions = () => expenseCategories().map((c) => ({ id: c.id, label: c.label, icon: c.icon, color: c.color }));

/** Novo boleto / editar boleto: nome, valor, dia que vence e categoria. */
export function BillForm({ bill, onSave, onRemove, onCancel }: BillFormProps) {
  const t = useT();
  const [title, setTitle] = useState(bill?.title ?? '');
  const [cents, setCents] = useState(Math.round((bill?.value ?? 0) * 100));
  const [dueDay, setDueDay] = useState(bill?.dueDay ?? 10);
  const [category, setCategory] = useState(bill?.category ?? 'casa');
  const [tried, setTried] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);

  const titleError = !title.trim() ? t(bm.billNameError) : '';
  const valueError = cents <= 0 ? t(bm.billValueError) : '';

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (titleError || valueError) return;
    onSave({ title: title.trim(), value: cents / 100, dueDay, category });
  };

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <label className={styles.fieldLabel} htmlFor="bill-title">
        {t(bm.billName)}
      </label>
      <input
        id="bill-title"
        className={`${styles.textInput} ${tried && titleError ? styles.inputError : ''}`}
        value={title}
        placeholder={t(bm.billNamePlaceholder)}
        maxLength={60}
        autoComplete="off"
        onChange={(e) => setTitle(e.target.value)}
        aria-invalid={tried && !!titleError}
        aria-describedby={tried && titleError ? 'bill-title-error' : undefined}
        data-autofocus
      />
      {tried && titleError && (
        <p id="bill-title-error" className={txStyles.errorText}>
          {titleError}
        </p>
      )}

      <div className={styles.formSpace}>
        <AmountField
          id="bill-value"
          label={t(bm.value)}
          cents={cents}
          onCentsChange={setCents}
          invalid={tried && !!valueError}
          describedBy={tried && valueError ? 'bill-value-error' : undefined}
        />
        {tried && valueError && (
          <p id="bill-value-error" className={txStyles.errorText}>
            {valueError}
          </p>
        )}
      </div>

      <div className={styles.formRow}>
        <DayField id="bill-day" label={t(bm.dueDay)} value={dueDay} onChange={setDueDay} />
        {/* O SelectMenu já escreve "Categoria" dentro do botão; o recuo alinha com o campo do dia */}
        <div className={`${styles.formCol} ${styles.selectAlign}`}>
          <SelectMenu label={t(bm.category)} value={category} options={categoryOptions()} onChange={setCategory} />
        </div>
      </div>

      {confirmRemove ? (
        <div className={styles.removeBox} role="alert">
          <p>
            <Rich msg={bm.removeBill} vars={{ name: bill?.title ?? '' }} tags={{ b: (x) => <b>{x}</b> }} />
          </p>
          <div className={txStyles.formActions}>
            <Button variant="ghost" onClick={() => setConfirmRemove(false)}>
              {t(tc.keep)}
            </Button>
            <Button variant="danger" onClick={onRemove}>
              <LuTrash2 size={17} /> {t(bm.yesRemove)}
            </Button>
          </div>
        </div>
      ) : (
        <div className={txStyles.formActions}>
          {onRemove ? (
            <Button variant="ghost" onClick={() => setConfirmRemove(true)}>
              <LuTrash2 size={17} /> {t(tc.remove)}
            </Button>
          ) : (
            <Button variant="ghost" onClick={onCancel}>
              {t(tc.cancel)}
            </Button>
          )}
          <Button variant="primary" type="submit">
            <LuCheck size={18} /> {t(bill ? bm.saveBill : bm.addBill)}
          </Button>
        </div>
      )}
    </form>
  );
}
