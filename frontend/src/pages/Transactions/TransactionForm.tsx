import { useEffect, useId, useRef, useState } from 'react';
import { LuCheck, LuLandmark, LuPencil, LuPiggyBank, LuPlus, LuSparkles, LuWallet, LuZap } from 'react-icons/lu';
import { PAYMENT_METHODS, suggestCategory } from '../../data/transactionCategories';
import { FREE_CUSTOM_CATEGORIES, userPlan } from '../../data/plans';
import { toIsoDate } from '../../utils/dates';
import type { PaletteId } from '../../types/prefs';
import type { PaymentMethod, TransactionInput, TransactionKind } from '../../types/transactions';
import { catColor } from './transactionUtils';
import { apiRequest } from '../../services/apiClient';
import { createCustomCategory } from '../../services/categoriesService';
import { useCategories, useCustomCategories } from '../../hooks/useCategories';
import { useAuth } from '../../context/AuthContext';
import { usePremium } from '../../components/premium/premiumContext';
import { premiumMsg } from '../../i18n/messages/premium';
import { SelectMenu, type SelectOption } from '../../components/ui/SelectMenu';
import { DatePicker } from '../../components/ui/DatePicker';
import { AmountField } from '../../components/ui/AmountField';
import { CategoryDialog } from '../../components/categories/CategoryDialog';
import styles from './Transactions.module.css';
import { Button } from '../../components/ui/Button';
import { useT } from '../../i18n';
import { customMsg } from '../../i18n/messages/categories';
import { txCommonMsg as tc, txMsg as tm } from '../../i18n/messages/transactions';

interface Props {
  /** Valores iniciais (edição) ou só o tipo (nova receita/despesa). */
  initial?: Partial<TransactionInput>;
  /** "quick" = cartão "Registro rápido" (3 toques); "full" = janela de nova/editar transação. */
  variant: 'quick' | 'full';
  palette: PaletteId;
  dark: boolean;
  onSave: (input: TransactionInput) => void;
  onCancel?: () => void;
  autoFocus?: boolean;
}

export function TransactionForm({ initial, variant, palette, dark, onSave, onCancel, autoFocus }: Props) {
  const uid = useId();
  const t = useT();
  const { user } = useAuth();
  const openPremium = usePremium();
  const amountRef = useRef<HTMLInputElement>(null);
  const editing = initial?.amount !== undefined;
  // Janela "Nova categoria" (#24), aberta pelo "+ Criar" no fim do "Em quê?"
  const [catDialog, setCatDialog] = useState(false);
  const [catBusy, setCatBusy] = useState(false);
  const [catError, setCatError] = useState('');

  const [kind, setKind] = useState<TransactionKind>(initial?.kind ?? 'despesa');
  const [cents, setCents] = useState(() => Math.round((initial?.amount ?? 0) * 100));
  const [category, setCategory] = useState(initial?.category ?? '');
  /** true quando a pessoa escolheu a categoria no grid (senão a descrição sugere sozinha). */
  const [catTouched, setCatTouched] = useState(Boolean(initial?.category));
  const [date, setDate] = useState(initial?.date ?? toIsoDate(new Date()));
  const [description, setDescription] = useState(initial?.description ?? '');
  // Enriquecimento do comerciante (Firecrawl): "IFOOD*1234" → "iFood" + categoria sugerida
  const [merchant, setMerchant] = useState<{ loading: boolean; found?: { name: string; url: string }; notFound?: boolean }>({
    loading: false,
  });

  const identifyMerchant = async () => {
    const query = description.trim();
    if (query.length < 3 || merchant.loading) return;
    setMerchant({ loading: true });
    try {
      const info = await apiRequest<{ name: string; url: string; suggestedCategory?: string }>(
        `/market/merchant?name=${encodeURIComponent(query)}`,
      );
      setDescription(info.name);
      if (info.suggestedCategory && !catTouched) setCategory(info.suggestedCategory);
      setMerchant({ loading: false, found: { name: info.name, url: info.url } });
    } catch {
      setMerchant({ loading: false, notFound: true });
    }
  };
  const [method, setMethod] = useState<PaymentMethod>(initial?.method ?? (initial?.kind === 'receita' ? 'pix' : 'debito'));
  const [impulse, setImpulse] = useState(initial?.impulse ?? false);
  const [recurring, setRecurring] = useState(initial?.recurring ?? false);
  const [accountId, setAccountId] = useState(initial?.accountId ?? '');
  // Contas do usuário: a 1ª é a principal (o servidor usa ela quando nenhuma é escolhida)
  const [accounts, setAccounts] = useState<SelectOption<string>[]>([]);
  useEffect(() => {
    apiRequest<{ items: { id: string; name: string; type?: string }[] }>('/accounts')
      .then((r) =>
        setAccounts(
          (r.items ?? []).map((a) => ({
            id: a.id,
            label: a.name,
            icon: a.type === 'savings' ? LuPiggyBank : a.type === 'wallet' ? LuWallet : LuLandmark,
          })),
        ),
      )
      .catch(() => {});
  }, []);
  const [tried, setTried] = useState(false);

  useEffect(() => {
    if (autoFocus) amountRef.current?.focus();
  }, [autoFocus]);

  const categories = useCategories(kind);
  const customs = useCustomCategories();
  // Plano grátis: até 3 categorias próprias — no "+ Criar" o Premium se apresenta
  const customsFull = userPlan(user) === 'free' && customs.length >= FREE_CUSTOM_CATEGORIES;
  const amountError = tried && cents <= 0 ? t(tm.amountError) : '';
  const categoryError = tried && !category ? t(tm.categoryError) : '';
  const today = toIsoDate(new Date());

  const switchKind = (k: TransactionKind) => {
    if (k === kind) return;
    setKind(k);
    setCategory('');
    setCatTouched(false);
    setImpulse(false);
    setMethod(k === 'receita' ? 'pix' : 'debito');
  };

  const reset = () => {
    setCents(0);
    setCategory('');
    setCatTouched(false);
    setDescription('');
    setDate(toIsoDate(new Date()));
    setImpulse(false);
    setTried(false);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (cents <= 0 || !category) {
      (cents <= 0 ? amountRef.current : document.getElementById(`${uid}-cat`))?.focus();
      return;
    }
    const label = categories.find((c) => c.id === category)?.label ?? '';
    onSave({
      kind,
      amount: cents / 100,
      category,
      date: date || today,
      description: description.trim() || label,
      method,
      impulse: kind === 'despesa' && impulse,
      recurring,
      accountId: accountId || undefined,
    });
    if (variant === 'quick') reset();
  };

  const step = cents > 0 ? (category ? 3 : 2) : 1;

  return (
    <>
    <form className={styles.form} onSubmit={submit} noValidate>
      {variant === 'quick' && (
        <div className={styles.steps3} aria-hidden="true">
          <span className={step >= 1 ? styles.stepOn : ''} />
          <span className={step >= 2 ? styles.stepOn : ''} />
          <span className={step >= 3 ? styles.stepOn : ''} />
        </div>
      )}

      <div className={styles.kindSwitch} role="radiogroup" aria-label={t(tm.kindLabel)}>
        <button
          type="button"
          role="radio"
          aria-checked={kind === 'receita'}
          className={kind === 'receita' ? styles.kindIncome : ''}
          onClick={() => switchKind('receita')}
        >
          {t(tm.income)}
        </button>
        <button
          type="button"
          role="radio"
          aria-checked={kind === 'despesa'}
          className={kind === 'despesa' ? styles.kindExpense : ''}
          onClick={() => switchKind('despesa')}
        >
          {t(tm.expense)}
        </button>
      </div>

      <AmountField
        ref={amountRef}
        id={`${uid}-amount`}
        label={t(tm.howMuch)}
        cents={cents}
        onCentsChange={setCents}
        invalid={!!amountError}
        describedBy={amountError ? `${uid}-amount-err` : undefined}
      />
      {amountError && (
        <p id={`${uid}-amount-err`} className={styles.errorText} role="alert">
          {amountError}
        </p>
      )}

      <div className={styles.label} id={`${uid}-cat-label`}>
        {t(tm.onWhat)}{' '}
        {category && !catTouched && <span className={styles.labelHint}>{t(tm.autoSuggestion)}</span>}
      </div>
      <div
        id={`${uid}-cat`}
        tabIndex={-1}
        className={`${styles.catGrid} ${kind === 'receita' ? styles.catGridIncome : ''}`}
        role="radiogroup"
        aria-labelledby={`${uid}-cat-label`}
      >
        {categories.map((c) => {
          const color = catColor(c.id, palette, dark);
          const Icon = c.icon;
          return (
            <button
              key={c.id}
              type="button"
              role="radio"
              aria-checked={category === c.id}
              className={`${styles.catBtn} ${category === c.id ? styles.catBtnOn : ''}`}
              onClick={() => {
                setCategory(c.id);
                setCatTouched(true);
              }}
            >
              <span className={styles.catIcon} style={{ background: `${color}22`, color }}>
                <Icon size={16} />
              </span>
              {c.label}
            </button>
          );
        })}
        {kind === 'despesa' && (
          <button
            type="button"
            className={`${styles.catBtn} ${styles.catBtnCreate}`}
            onClick={() => {
              setCatError('');
              // No teto do plano grátis, o "+ Criar" vira vitrine do Premium
              if (customsFull) openPremium({ msg: premiumMsg.reasonCategories, vars: { n: FREE_CUSTOM_CATEGORIES } });
              else setCatDialog(true);
            }}
          >
            <span className={styles.catIcon} aria-hidden="true">
              <LuPlus size={16} />
            </span>
            {t(customMsg.newButton)}
          </button>
        )}
      </div>
      {categoryError && (
        <p className={styles.errorText} role="alert">
          {categoryError}
        </p>
      )}

      <div className={styles.metaRow}>
        <DatePicker value={date || today} max={today} onChange={setDate} />
        <label className={styles.metaField}>
          <LuPencil size={16} aria-hidden="true" />
          <span className={styles.srOnly}>{t(tm.description)}</span>
          <input
            type="text"
            placeholder={t(tm.descriptionPlaceholder)}
            maxLength={60}
            value={description}
            onChange={(e) => {
              const text = e.target.value;
              setDescription(text);
              setMerchant({ loading: false });
              // Categorização automática: enquanto a pessoa não escolheu no grid,
              // a descrição decide a categoria (o mesmo mapa do servidor).
              if (!catTouched) setCategory(suggestCategory(text, kind));
            }}
          />
        </label>
        {description.trim().length >= 3 && (
          <button
            type="button"
            className={styles.merchantBtn}
            onClick={identifyMerchant}
            disabled={merchant.loading}
            title={t(tm.merchantTitle)}
          >
            <LuSparkles size={13} aria-hidden="true" />
            {t(merchant.loading ? tm.searching : tm.identify)}
          </button>
        )}
      </div>
      {merchant.found && (
        <p className={styles.merchantFound}>
          {merchant.found.name} ·{' '}
          <a href={merchant.found.url} target="_blank" rel="noreferrer">
            {t(tm.officialSite)}
          </a>
        </p>
      )}
      {merchant.notFound && <p className={styles.merchantFound}>{t(tm.merchantNotFound)}</p>}

      {variant === 'full' && (
        <SelectMenu
          label={t(kind === 'receita' ? tm.howReceived : tm.howPaid)}
          value={method}
          options={PAYMENT_METHODS}
          onChange={setMethod}
        />
      )}

      {/* Só pergunta a conta quando há mais de uma para escolher (#47) */}
      {variant === 'full' && accounts.length > 1 && (
        <SelectMenu
          label={t(tm.whichAccount)}
          value={accounts.some((a) => a.id === accountId) ? accountId : accounts[0].id}
          options={accounts}
          onChange={setAccountId}
        />
      )}

      <label className={styles.impulseBox}>
        <span>
          <b>{t(tm.repeat)}</b>
          <small>{t(tm.repeatHint)}</small>
        </span>
        <input type="checkbox" role="switch" checked={recurring} onChange={(e) => setRecurring(e.target.checked)} />
        <span className={styles.switch} aria-hidden="true" />
      </label>

      {kind === 'despesa' && (
        <label className={styles.impulseBox}>
          <span className={styles.impulseIcon} aria-hidden="true">
            <LuZap size={17} />
          </span>
          <span>
            <b>{t(tm.wasImpulse)}</b>
            <small>{t(tm.impulseHint)}</small>
          </span>
          <input type="checkbox" role="switch" checked={impulse} onChange={(e) => setImpulse(e.target.checked)} />
          <span className={styles.switch} aria-hidden="true" />
        </label>
      )}

      <div className={styles.formActions}>
        {onCancel && (
          <Button variant="ghost" onClick={onCancel}>
            {t(tc.cancel)}
          </Button>
        )}
        <Button variant="primary" className={styles.btnSave} type="submit">
          <LuCheck size={19} />{' '}
          {t(
            variant === 'quick'
              ? kind === 'despesa'
                ? tm.saveQuickExpense
                : tm.saveQuickIncome
              : editing
                ? tm.saveChanges
                : kind === 'despesa'
                  ? tm.saveExpense
                  : tm.saveIncome,
          )}
        </Button>
      </div>
    </form>

    {catDialog && (
      <CategoryDialog
        busy={catBusy}
        error={catError}
        onClose={() => setCatDialog(false)}
        onSubmit={async (name, icon) => {
          setCatBusy(true);
          try {
            const item = await createCustomCategory(user, name, icon);
            setCategory(item.slug);
            setCatTouched(true);
            setCatDialog(false);
          } catch (err) {
            setCatError(err instanceof Error ? err.message : '');
          } finally {
            setCatBusy(false);
          }
        }}
      />
    )}
    </>
  );
}
