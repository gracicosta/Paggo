import { useState } from 'react';
import { motion } from 'motion/react';
import { LuCircleAlert, LuClock, LuLightbulb, LuPlus, LuReceipt, LuRepeat } from 'react-icons/lu';
import { useFinance } from '../../context/FinanceContext';
import { useAuth } from '../../context/AuthContext';
import { FREE_SUBSCRIPTIONS, premiumPrice, userPlan } from '../../data/plans';
import { useFontStep } from '../../hooks/useFontStep';
import { useToast } from '../../hooks/useToast';
import { useBillPayment } from '../../hooks/useBillPayment';
import { useSubscriptionPrices } from '../../hooks/useSubscriptionPrices';
import type { FixedBillItem, SubscriptionItem } from '../../types/auth';
import type { PaletteId } from '../../types/prefs';
import { brl } from '../../utils/format';
import { monthKeys } from '../../utils/dates';
import { fade } from '../../components/animations/fade';
import { SummaryCard } from '../../components/finance/SummaryCard';
import { Pill } from '../../components/finance/Pill';
import { Modal } from '../../components/ui/Modal';
import { ViewTabs, type TransactionsView } from './components/ViewTabs';
import { UndoToast } from './components/UndoToast';
import { BillRow } from './components/bills/BillRow';
import { BillForm } from './components/bills/BillForm';
import { BillsCalendar } from './components/bills/BillsCalendar';
import { SubscriptionForm } from './components/bills/SubscriptionForm';
import { SubscriptionTile } from './components/bills/SubscriptionTile';
import { GROUPS, billTotals, billView, currentMonthKey, isOpen, newId, priceCheck, type BillView } from '../../utils/billUtils';
import txStyles from './Transactions.module.css';
import limitStyles from './Limits.module.css';
import styles from './Bills.module.css';
import { Button } from '../../components/ui/Button';
import { tr, useT, type Msg } from '../../i18n';
import { Rich } from '../../i18n/Rich';
import { billsMsg as bm, txCommonMsg as tc, txMsg as tm } from '../../i18n/messages/transactions';
import { usePremium } from '../../components/premium/premiumContext';
import { premiumMsg } from '../../i18n/messages/premium';

const FADE = 0.3;
const fadeIn = (i: number) => fade(i, FADE);

type Filter = 'todos' | 'abertos' | 'pagos';
const FILTER_LABEL: Record<Filter, Msg> = { todos: bm.filterAll, abertos: bm.filterOpen, pagos: bm.filterPaid };
const FILTER_TEST: Record<Filter, (v: BillView) => boolean> = {
  todos: () => true,
  abertos: (v) => isOpen(v.state),
  pagos: (v) => v.state === 'paid',
};

type Dialog = { kind: 'bill'; id?: string } | { kind: 'sub'; id?: string } | null;
type Toast = { text: string; undo?: () => void };

export interface BillsPageProps {
  /** Mês escolhido no topo ("Novembro 2026"). */
  month: string;
  palette: PaletteId;
  dark: boolean;
  onViewChange: (view: TransactionsView) => void;
}

/**
 * Aba "Boletos e assinaturas" de Transações: as contas fixas do perfil (onboarding) com o status do mês,
 * "Já paguei" (paidMonth, o mesmo botão do Dashboard), calendário de vencimentos e as assinaturas
 * comparadas com o preço oficial (GET /market/subscriptions, a mesma regra da tela de Insights).
 */
/** "1 boleto" / "3 boletos" no idioma da tela. */
const billCount = (n: number) => (n === 1 ? tr(bm.oneBill) : tr(bm.bills, { n }));

export function BillsPage({ month, palette, dark, onViewChange }: BillsPageProps) {
  const t = useT();
  const { fixedBills, subscriptions, saveFixedBills, saveSubscriptions } = useFinance();
  const setPaid = useBillPayment();
  const prices = useSubscriptionPrices();
  const font = useFontStep();
  const [toast, setToast, closeToast] = useToast<Toast>((t) => (t.undo ? 6000 : 3000));
  const [filter, setFilter] = useState<Filter>('todos');
  const [dialog, setDialog] = useState<Dialog>(null);
  // Plano grátis: até 3 assinaturas (o servidor também barra)
  const { user } = useAuth();
  const subsFull = userPlan(user) === 'free' && subscriptions.length >= FREE_SUBSCRIPTIONS;
  const openPremium = usePremium();
  const newSub = () =>
    subsFull
      ? openPremium({ msg: premiumMsg.reasonSubs, vars: { n: FREE_SUBSCRIPTIONS } })
      : setDialog({ kind: 'sub' });

  const keys = monthKeys(month);
  const monthKey = keys.current;
  const isCurrent = monthKey === currentMonthKey();
  const isPast = monthKey < currentMonthKey();

  const views = fixedBills.map((b) => billView(b, monthKey)).sort((a, b) => a.day - b.day);
  const totals = billTotals(views);
  const visible = views.filter(FILTER_TEST[isCurrent ? filter : 'todos']);
  const subsTotal = subscriptions.reduce((s, x) => s + x.price, 0);
  const savings = subscriptions
    .map((s) => ({ sub: s, check: priceCheck(s, prices) }))
    .filter((x) => x.check?.kind === 'cheaper');

  /** "Desfazer" do aviso: volta a lista de antes e fecha o aviso. */
  const undoTo = (restore: () => void) => {
    restore();
    setToast(null);
  };

  // ---------- Boletos ----------
  const pay = (id: string) => {
    const bill = fixedBills.find((b) => b.id === id);
    if (!bill) return;
    setPaid(bill, monthKey, true);
    setToast({ text: t(bm.paidNote, { name: bill.title }), undo: () => undoTo(() => setPaid(bill, monthKey, false)) });
  };

  const saveBill = (data: Pick<FixedBillItem, 'title' | 'value' | 'dueDay' | 'category'>, id?: string) => {
    if (id) {
      saveFixedBills(fixedBills.map((b) => (b.id === id ? { ...b, ...data } : b)));
      setToast({ text: t(bm.billSaved, { name: data.title }) });
    } else {
      saveFixedBills([...fixedBills, { id: newId(), status: 'Pendente', ...data }]);
      setToast({ text: t(bm.billAdded, { name: data.title, day: data.dueDay }) });
    }
    setDialog(null);
  };

  const removeBill = (id: string) => {
    const before = fixedBills;
    const bill = fixedBills.find((b) => b.id === id);
    saveFixedBills(fixedBills.filter((b) => b.id !== id));
    setToast({ text: t(bm.billRemoved, { name: bill?.title ?? '' }), undo: () => undoTo(() => saveFixedBills(before)) });
    setDialog(null);
  };

  // ---------- Assinaturas ----------
  const saveSub = (data: Pick<SubscriptionItem, 'name' | 'price' | 'dueDay' | 'service' | 'color'>, id?: string) => {
    if (id) {
      saveSubscriptions(subscriptions.map((s) => (s.id === id ? { ...s, ...data } : s)));
      setToast({ text: t(bm.subSaved, { name: data.name }) });
    } else {
      saveSubscriptions([...subscriptions, { id: newId(), ...data }]);
      setToast({ text: t(bm.subAdded, { name: data.name }) });
    }
    setDialog(null);
  };

  const removeSub = (id: string) => {
    const before = subscriptions;
    const sub = subscriptions.find((s) => s.id === id);
    saveSubscriptions(subscriptions.filter((s) => s.id !== id));
    setToast({ text: t(bm.subRemoved, { name: sub?.name ?? '' }), undo: () => undoTo(() => saveSubscriptions(before)) });
    setDialog(null);
  };

  // ---------- Dica do Paggo ----------
  let tip: React.ReactNode;
  if (!fixedBills.length) {
    tip = <>{t(bm.tipEmpty)}</>;
  } else if (isPast) {
    tip = <>{t(bm.tipPast)}</>;
  } else if (!isCurrent) {
    tip = <Rich msg={bm.tipFuture} vars={{ month: keys.name, value: brl(totals.total) }} tags={{ b: (x) => <b>{x}</b> }} />;
  } else if (totals.late.length) {
    const first = totals.late[0];
    tip = (
      <>
        <p>
          {totals.late.length === 1 ? (
            <Rich
              msg={bm.tipLateOne}
              vars={{ name: first.bill.title, days: first.daysUntil === -1 ? t(bm.dayOne) : t(bm.days, { n: -first.daysUntil }) }}
              tags={{ b: (x) => <b>{x}</b> }}
            />
          ) : (
            <Rich msg={bm.tipLateMany} vars={{ n: totals.late.length }} tags={{ b: (x) => <b>{x}</b> }} />
          )}{' '}
          <Rich msg={bm.tipLateAdvice} tags={{ b: (x) => <b>{x}</b> }} />
        </p>
        {totals.soonValue > 0 && (
          <p>
            <Rich msg={bm.tipSoon} vars={{ value: brl(totals.soonValue) }} tags={{ b: (x) => <b>{x}</b> }} />
          </p>
        )}
      </>
    );
  } else if (totals.left > 0) {
    tip = (
      <>
        <Rich msg={bm.tipLeft} vars={{ month: keys.name, value: brl(totals.left) }} tags={{ b: (x) => <b>{x}</b> }} />
        {savings.length > 0 && (
          <>
            {' '}
            <Rich
              msg={bm.tipSave}
              vars={{ value: brl(savings[0].check?.kind === 'cheaper' ? savings[0].check.saves : 0), name: savings[0].sub.name }}
              tags={{ b: (x) => <b>{x}</b> }}
            />
          </>
        )}
      </>
    );
  } else {
    tip = (
      <>
        {t(bm.tipAllPaid, { month: keys.name })}
        {subsTotal > 0 && (
          <>
            {' '}
            <Rich msg={bm.tipSubsYear} vars={{ value: brl(subsTotal * 12) }} tags={{ b: (x) => <b>{x}</b> }} />
          </>
        )}
      </>
    );
  }

  const editingBill = dialog?.kind === 'bill' && dialog.id ? fixedBills.find((b) => b.id === dialog.id) : undefined;
  const editingSub = dialog?.kind === 'sub' && dialog.id ? subscriptions.find((s) => s.id === dialog.id) : undefined;

  return (
    <main className={txStyles.page} style={{ fontSize: `${font.fontSizePx}px` }}>
      <motion.section {...fadeIn(0)} className={txStyles.head}>
        <div>
          <h1 className={txStyles.title}>{t(bm.title)}</h1>
          <p className={txStyles.subtitle}>{t(bm.subtitle)}</p>
        </div>
        <div className={txStyles.cta}>
          <Button variant="ghost" onClick={newSub}>
            <LuRepeat size={18} /> {t(bm.newSub)}
          </Button>
          <Button variant="primary" onClick={() => setDialog({ kind: 'bill' })}>
            <LuPlus size={18} /> {t(bm.newBill)}
          </Button>
        </div>
      </motion.section>

      <ViewTabs view="boletos" onChange={onViewChange} />

      {/* ---------- Resumo ---------- */}
      <section className={txStyles.kpis} aria-label={t(bm.summaryOf, { month: keys.name })}>
        {isCurrent ? (
          <SummaryCard
            title={t(bm.stillToPay, { month: keys.name })}
            icon={LuReceipt}
            hero
            value={brl(totals.left)}
            className={txStyles.kpi}
            motionProps={fadeIn(1)}
          >
            <span className={limitStyles.meter} aria-hidden="true">
              <span style={{ width: `${totals.total ? Math.min(100, (totals.paid / totals.total) * 100) : 0}%` }} />
            </span>
            <Pill tone="hero">
              {t(bm.paidOf, { paid: brl(totals.paid), total: brl(totals.total) })}
            </Pill>
          </SummaryCard>
        ) : (
          <SummaryCard title={t(bm.billsOf, { month: keys.name })} icon={LuReceipt} hero value={brl(totals.total)} className={txStyles.kpi} motionProps={fadeIn(1)}>
            <Pill tone="hero">{billCount(views.length)}</Pill>
          </SummaryCard>
        )}
        <SummaryCard
          title={t(bm.late)}
          icon={LuCircleAlert}
          tone="bad"
          value={billCount(totals.late.length)}
          className={txStyles.kpi}
          motionProps={fadeIn(2)}
        >
          {totals.late.length ? (
            <Pill tone="bad">
              {totals.late[0].bill.title} · {brl(totals.late[0].bill.value)}
              {totals.late.length > 1 && ` ${t(bm.andMore, { n: totals.late.length - 1 })}`}
            </Pill>
          ) : (
            <Pill tone="ok">{t(bm.noneLate)}</Pill>
          )}
        </SummaryCard>
        <SummaryCard
          title={t(bm.soon)}
          icon={LuClock}
          tone="warn"
          value={billCount(totals.soon.length)}
          className={txStyles.kpi}
          motionProps={fadeIn(3)}
        >
          <Pill tone={totals.soon.length ? 'warn' : 'ok'}>
            {totals.soon.length ? t(bm.soonTotal, { value: brl(totals.soonValue) }) : t(bm.nothingSoon)}
          </Pill>
        </SummaryCard>
        <SummaryCard title={t(bm.subsPerMonth)} icon={LuRepeat} tone="info" value={brl(subsTotal)} className={txStyles.kpi} motionProps={fadeIn(4)}>
          <Pill tone="info">{t(tc.perYear, { value: brl(subsTotal * 12) })}</Pill>
        </SummaryCard>
      </section>

      <div className={txStyles.grid}>
        {/* ---------- Lista de boletos ---------- */}
        <motion.section {...fadeIn(5)} className={`${txStyles.card} ${styles.bills}`} aria-labelledby="bills-title">
          <header className={styles.billsHead}>
            <h2 id="bills-title">{t(bm.yourBills, { month: keys.name })}</h2>
            {isCurrent && views.length > 0 && (
              <div className={txStyles.seg} role="radiogroup" aria-label={t(tm.show)}>
                {(Object.keys(FILTER_LABEL) as Filter[]).map((f) => (
                  <button
                    key={f}
                    type="button"
                    role="radio"
                    aria-checked={filter === f}
                    className={filter === f ? txStyles.segOn : ''}
                    onClick={() => setFilter(f)}
                  >
                    {t(FILTER_LABEL[f])} <em className={styles.count}>{views.filter(FILTER_TEST[f]).length}</em>
                  </button>
                ))}
              </div>
            )}
          </header>

          {GROUPS.map((g) => {
            const items = visible.filter((v) => g.states.includes(v.state));
            if (!items.length) return null;
            return (
              <div key={g.id}>
                <h3 className={styles.group}>{t(g.title)}</h3>
                <ul className={styles.rows}>
                  {items.map((v) => (
                    <BillRow
                      key={v.bill.id}
                      view={v}
                      monthKey={monthKey}
                      palette={palette}
                      dark={dark}
                      onPay={pay}
                      onEdit={(id) => setDialog({ kind: 'bill', id })}
                    />
                  ))}
                </ul>
              </div>
            );
          })}

          {views.length > 0 && !visible.length && (
            <p className={`${txStyles.muted} ${styles.empty}`}>
              {t(filter === 'pagos' ? bm.nonePaid : bm.allPaid)}
            </p>
          )}

          <button type="button" className={`${limitStyles.addRow} ${styles.addRow}`} onClick={() => setDialog({ kind: 'bill' })}>
            <span className={limitStyles.limitIcon} aria-hidden="true">
              <LuPlus size={19} />
            </span>
            <span>
              {t(views.length ? bm.addAnother : bm.addFirst)}
              <small>{t(bm.addHint)}</small>
            </span>
          </button>
        </motion.section>

        {/* ---------- Coluna da direita ---------- */}
        <aside className={txStyles.side}>
          <motion.div {...fadeIn(6)}>
            <BillsCalendar monthKey={monthKey} monthName={keys.name} views={views} subscriptions={subscriptions} />
          </motion.div>
          <motion.section {...fadeIn(7)} className={`${limitStyles.tip} ${styles.tip}`} aria-labelledby="bills-tip-title">
            <h2 id="bills-tip-title">
              <LuLightbulb size={19} aria-hidden="true" /> {t(tc.paggoTip)}
            </h2>
            <div className={styles.tipBody}>{tip}</div>
          </motion.section>
        </aside>
      </div>

      {/* ---------- Assinaturas ---------- */}
      <motion.section {...fadeIn(8)} className={`${txStyles.card} ${styles.subs}`} aria-labelledby="subs-title">
        <header className={styles.subsHead}>
          <div>
            <h2 id="subs-title">{t(bm.yourSubs)}</h2>
            <p className={txStyles.muted}>
              {subscriptions.length ? (
                <Rich msg={bm.subsTotal} vars={{ month: brl(subsTotal), year: brl(subsTotal * 12) }} tags={{ b: (x) => <b>{x}</b> }} />
              ) : (
                t(bm.subsEmpty)
              )}
            </p>
          </div>
          <Button variant="ghost" onClick={newSub}>
            <LuPlus size={18} /> {t(bm.newSub)}
          </Button>
        </header>
        <ul className={styles.subGrid}>
          {subscriptions.map((s) => (
            <SubscriptionTile key={s.id} sub={s} prices={prices} onEdit={(id) => setDialog({ kind: 'sub', id })} />
          ))}
          <li>
            <button type="button" className={styles.subAdd} onClick={newSub}>
              <span aria-hidden="true">
                <LuPlus size={24} />
              </span>
              <b>{t(subsFull ? bm.moreSubsPremium : bm.addSub)}</b>
              <small>
                {subsFull
                  ? t(bm.subsFreeLimit, { n: FREE_SUBSCRIPTIONS, price: premiumPrice() })
                  : t(bm.subsAddHint)}
              </small>
            </button>
          </li>
        </ul>
      </motion.section>

      <div className={txStyles.a11y} role="group" aria-label={t(tc.fontSize)}>
        {t(tc.fontSizeColon)}
        <button type="button" onClick={() => font.changeFont(-1)} disabled={!font.canDecrease} aria-label={t(tc.fontDown)}>
          A−
        </button>
        <button type="button" onClick={() => font.changeFont(1)} disabled={!font.canIncrease} aria-label={t(tc.fontUp)}>
          A+
        </button>
      </div>

      {/* Celular e tablet: novo boleto pelo botão "+" */}
      <button type="button" className={txStyles.fab} onClick={() => setDialog({ kind: 'bill' })} aria-label={t(bm.newBill)}>
        <LuPlus size={28} />
      </button>

      {dialog?.kind === 'bill' && (
        <Modal title={t(editingBill ? bm.editBill : bm.newBill)} onClose={() => setDialog(null)}>
          <BillForm
            bill={editingBill}
            onSave={(data) => saveBill(data, editingBill?.id)}
            onRemove={editingBill ? () => removeBill(editingBill.id) : undefined}
            onCancel={() => setDialog(null)}
          />
        </Modal>
      )}

      {dialog?.kind === 'sub' && (
        <Modal title={t(editingSub ? bm.editSub : bm.newSub)} onClose={() => setDialog(null)}>
          <SubscriptionForm
            sub={editingSub}
            prices={prices}
            onSave={(data) => saveSub(data, editingSub?.id)}
            onRemove={editingSub ? () => removeSub(editingSub.id) : undefined}
            onCancel={() => setDialog(null)}
          />
        </Modal>
      )}

      {toast && <UndoToast text={toast.text} onUndo={toast.undo} onClose={closeToast} />}
    </main>
  );
}
