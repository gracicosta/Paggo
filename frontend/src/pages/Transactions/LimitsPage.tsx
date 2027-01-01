import { useState } from 'react';
import { motion } from 'motion/react';
import { LuPlus, LuTrendingDown, LuWallet, LuZap } from 'react-icons/lu';
import { useTransactions } from '../../context/TransactionsContext';
import { useFinance, useMonthFinance } from '../../context/FinanceContext';
import { categoryById } from '../../data/transactionCategories';
import { useAuth } from '../../context/AuthContext';
import { FREE_CATEGORY_LIMITS, premiumPrice, userPlan } from '../../data/plans';
import { useCategories } from '../../hooks/useCategories';
import { useFontStep } from '../../hooks/useFontStep';
import { useToast } from '../../hooks/useToast';
import type { PaletteId } from '../../types/prefs';
import { brl, brlInt } from '../../utils/format';
import { fade } from '../../components/animations/fade';
import { SummaryCard } from '../../components/finance/SummaryCard';
import { Pill } from '../../components/finance/Pill';
import { Modal } from '../../components/ui/Modal';
import { ViewTabs, type TransactionsView } from './components/ViewTabs';
import { UndoToast } from './components/UndoToast';
import { LimitRow } from './components/limits/LimitRow';
import { LimitEditor } from './components/limits/LimitEditor';
import { NewLimitPicker } from './components/limits/NewLimitPicker';
import { LimitTipCard } from './components/limits/LimitTipCard';
import {
  buildLimitRows,
  categoriesWithoutLimit,
  categoryAverage,
  daysLeft,
  limitTip,
  limitTotals,
  withLimit,
  type LimitStatus,
} from './limitUtils';
import txStyles from './Transactions.module.css';
import styles from './Limits.module.css';
import { Button } from '../../components/ui/Button';
import { useT, type Msg } from '../../i18n';
import { limitsMsg as lm, txCommonMsg as tc, txMsg as tm } from '../../i18n/messages/transactions';
import { usePremium } from '../../components/premium/premiumContext';
import { premiumMsg } from '../../i18n/messages/premium';

const FADE = 0.3;
const fadeIn = (i: number) => fade(i, FADE);


type Filter = 'todos' | 'alerta' | 'estourados';
const FILTER_LABEL: Record<Filter, Msg> = { todos: lm.filterAll, alerta: lm.filterWarn, estourados: lm.filterOver };
const FILTER_STATUS: Record<Filter, LimitStatus[]> = { todos: ['ok', 'warn', 'bad'], alerta: ['warn'], estourados: ['bad'] };

/** Janela do celular: escolher categoria nova ou editar um limite. */
type Dialog = { mode: 'pick' } | { mode: 'edit'; id: string } | null;

/** Abaixo desta largura o cartão "Editar limite" some e a edição abre numa janela (igual ao Registro rápido). */
const SIDE_EDITOR_QUERY = '(min-width: 1101px)';

export interface LimitsPageProps {
  /** Mês escolhido no topo ("Novembro 2026"). */
  month: string;
  palette: PaletteId;
  dark: boolean;
  onViewChange: (view: TransactionsView) => void;
}

/**
 * Aba "Limites do mês" de Transações (doc 5.5, LIM-RF01 a RF04): quanto foi combinado para cada
 * categoria e quanto já saiu, com faixas tranquilo / atenção (80%) / estourou, editar, criar e remover limite.
 * O gasto vem das transações (useMonthFinance) e os limites do perfil (FinanceContext).
 */
export function LimitsPage({ month, palette, dark, onViewChange }: LimitsPageProps) {
  const t = useT();
  const openPremium = usePremium();
  const limitsPremium = () => openPremium({ msg: premiumMsg.reasonLimits, vars: { n: FREE_CATEGORY_LIMITS } });
  const { transactions } = useTransactions();
  const { categoryBudgets: profileBudgets, saveCategoryBudgets } = useFinance();
  const { keys, categoryBudgets, byCategory } = useMonthFinance(month);
  const font = useFontStep();
  const [toast, setToast, closeToast] = useToast<string>(() => 3000);

  const rows = buildLimitRows(categoryBudgets);
  const totals = limitTotals(rows);
  const days = daysLeft(keys.current);
  const tip = limitTip(rows, days);
  const categories = useCategories('despesa');
  const free = categoriesWithoutLimit(profileBudgets, categories);
  // Plano grátis: limites em até 3 categorias (o servidor também barra)
  const { user } = useAuth();
  const limitsFull =
    userPlan(user) === 'free' && profileBudgets.filter((b) => b.limit > 0).length >= FREE_CATEGORY_LIMITS;
  const canCreate = free.length > 0 && !limitsFull;

  const [filter, setFilter] = useState<Filter>('todos');
  const visible = rows.filter((r) => FILTER_STATUS[filter].includes(r.status));
  // Cartão da direita: a categoria escolhida, ou a mais apertada
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = rows.find((r) => r.id === selectedId)?.id ?? (selectedId && free.some((c) => c.id === selectedId) ? selectedId : rows[0]?.id);
  const [dialog, setDialog] = useState<Dialog>(null);

  const average = (id: string) => categoryAverage(transactions, id, keys.current);
  const sideEditor = () => window.matchMedia(SIDE_EDITOR_QUERY).matches;

  // ---------- Ações ----------
  const openEditor = (id: string) => {
    setSelectedId(id);
    if (!sideEditor()) setDialog({ mode: 'edit', id });
  };

  const saveLimit = (id: string, limit: number) => {
    // "Novo" = a categoria ainda não tinha limite (ela pode existir com limite 0, criada por um lançamento)
    const isNew = !profileBudgets.some((b) => b.id === id && b.limit > 0);
    if (isNew && limitsFull) {
      setDialog(null);
      limitsPremium();
      return;
    }
    saveCategoryBudgets(withLimit(profileBudgets, id, limit));
    setToast(t(isNew ? lm.created : lm.savedMsg, { name: categoryById(id).label, value: brlInt(limit) }));
    setDialog(null);
  };

  const removeLimit = (id: string) => {
    saveCategoryBudgets(withLimit(profileBudgets, id, 0));
    setToast(t(lm.removed, { name: categoryById(id).label }));
    setSelectedId(null);
    setDialog(null);
  };

  const moveLimit = (fromId: string, toId: string, amount: number) => {
    const from = profileBudgets.find((b) => b.id === fromId);
    const to = profileBudgets.find((b) => b.id === toId);
    if (!from || !to) return;
    saveCategoryBudgets(withLimit(withLimit(profileBudgets, fromId, from.limit - amount), toId, to.limit + amount));
    setToast(t(lm.moved, { value: brlInt(amount), from: categoryById(fromId).label, to: categoryById(toId).label }));
  };

  const newLimit = () => {
    if (limitsFull) {
      limitsPremium();
      return;
    }
    if (sideEditor() && free.length) setSelectedId(free[0].id);
    else setDialog({ mode: 'pick' });
  };
  const openPicker = () => (limitsFull ? limitsPremium() : setDialog({ mode: 'pick' }));

  const editorFor = (id: string, inDialog: boolean) => {
    const current = profileBudgets.find((b) => b.id === id && b.limit > 0);
    return (
      <LimitEditor
        key={`${id}-${current?.limit ?? 0}`}
        categoryId={id}
        limit={current?.limit}
        spent={byCategory.get(id) ?? 0}
        average={average(id)}
        palette={palette}
        dark={dark}
        onSave={(limit) => saveLimit(id, limit)}
        onRemove={current ? () => removeLimit(id) : undefined}
        onCancel={inDialog ? () => setDialog(null) : () => setSelectedId(null)}
        autoFocus={inDialog}
      />
    );
  };

  const selectedIsNew = !!selected && !rows.some((r) => r.id === selected);

  return (
    <main className={txStyles.page} style={{ fontSize: `${font.fontSizePx}px` }}>
      <motion.section {...fadeIn(0)} className={txStyles.head}>
        <div>
          <h1 className={txStyles.title}>{t(lm.title)}</h1>
          <p className={txStyles.subtitle}>{t(lm.subtitle, { month: keys.name })}</p>
        </div>
        <div className={txStyles.cta}>
          <Button variant="primary" onClick={newLimit}>
            <LuPlus size={18} /> {t(lm.newLimit)}
          </Button>
        </div>
      </motion.section>

      <ViewTabs view="limites" onChange={onViewChange} />

      {/* ---------- Resumo ---------- */}
      <section className={txStyles.kpis} aria-label={t(lm.summaryOf, { month: keys.name })}>
        <SummaryCard title={t(lm.used)} icon={LuWallet} hero value={brl(totals.spent)} className={txStyles.kpi} motionProps={fadeIn(1)}>
          <span className={styles.meter} aria-hidden="true">
            <span style={{ width: `${Math.min(100, totals.used * 100)}%` }} />
          </span>
          <Pill tone="hero">
            {t(lm.usedPct, { pct: Math.round(totals.used * 100), value: brlInt(totals.limit) })}
            {days > 0 && ` · ${days === 1 ? t(lm.lastDay) : t(lm.daysLeft, { n: days })}`}
          </Pill>
        </SummaryCard>
        <SummaryCard title={t(lm.canSpend)} icon={LuWallet} tone="ok" value={brl(totals.left)} className={txStyles.kpi} motionProps={fadeIn(2)}>
          <Pill tone="ok">{days > 0 ? t(lm.perDayApprox, { value: brlInt(totals.left / days) }) : t(lm.leftIn, { month: keys.name })}</Pill>
        </SummaryCard>
        <SummaryCard
          title={t(lm.near)}
          icon={LuZap}
          tone="warn"
          value={totals.warn.length === 1 ? t(lm.oneCategory) : t(lm.categories, { n: totals.warn.length })}
          className={txStyles.kpi}
          motionProps={fadeIn(3)}
        >
          <Pill tone={totals.warn.length ? 'warn' : 'ok'}>{t(totals.warn.length ? lm.passed80 : lm.none80)}</Pill>
        </SummaryCard>
        <SummaryCard
          title={t(lm.over)}
          icon={LuTrendingDown}
          tone="bad"
          value={totals.over.length === 1 ? t(lm.oneCategory) : t(lm.categories, { n: totals.over.length })}
          className={txStyles.kpi}
          motionProps={fadeIn(4)}
        >
          {totals.over.length ? (
            <Pill tone="bad">
              {totals.over[0].label}
              {totals.over[0].left < -0.5 && ` · ${t(lm.above, { value: brlInt(-totals.over[0].left) })}`}
              {totals.over.length > 1 && ` ${t(lm.andMore, { n: totals.over.length - 1 })}`}
            </Pill>
          ) : (
            <Pill tone="ok">{t(lm.noneOver)}</Pill>
          )}
        </SummaryCard>
      </section>

      <div className={txStyles.grid}>
        {/* ---------- Lista de limites ---------- */}
        <motion.section {...fadeIn(5)} className={`${txStyles.card} ${styles.limits}`} aria-labelledby="limits-title">
          <header className={styles.limitsHead}>
            <h2 id="limits-title">{t(lm.yourLimits, { month: keys.name })}</h2>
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
                  {t(FILTER_LABEL[f])}
                </button>
              ))}
            </div>
            <ul className={styles.legendInline} aria-label={t(lm.barColors)}>
              <li>
                <i className={styles.fillOk} /> {t(lm.upTo79)}
              </li>
              <li>
                <i className={styles.fillWarn} /> {t(lm.from80)}
              </li>
              <li>
                <i className={styles.fillBad} /> {t(lm.pastLimit)}
              </li>
            </ul>
          </header>

          {visible.length ? (
            <ul className={styles.limitList}>
              {visible.map((r) => (
                <LimitRow key={r.id} row={r} days={days} selected={r.id === selected} palette={palette} dark={dark} onEdit={openEditor} />
              ))}
            </ul>
          ) : (
            <p className={`${txStyles.muted} ${styles.emptyFilter}`}>
              {t(rows.length ? (filter === 'alerta' ? lm.emptyWarn : lm.emptyOver) : lm.emptyNone)}
            </p>
          )}

          {canCreate && (
            <button type="button" className={styles.addRow} onClick={openPicker}>
              <span className={styles.limitIcon} aria-hidden="true">
                <LuPlus size={19} />
              </span>
              <span>
                {t(lm.createOther)}
                <small>{free.map((c) => c.label).join(', ')}</small>
              </span>
            </button>
          )}
          {limitsFull && free.length > 0 && (
            <p className={`${txStyles.muted} ${styles.emptyFilter}`}>
              {t(lm.freePlan, { n: FREE_CATEGORY_LIMITS, price: premiumPrice() })}{' '}
              <button type="button" className={txStyles.link} onClick={limitsPremium}>
                {t(premiumMsg.seePremium)}
              </button>
            </p>
          )}
        </motion.section>

        {/* ---------- Coluna da direita ---------- */}
        <aside className={txStyles.side}>
          {selected && (
            <motion.section {...fadeIn(6)} className={`${txStyles.card} ${styles.editorCard}`} aria-labelledby="editor-title">
              <header className={txStyles.cardHead}>
                <h2 id="editor-title">{t(selectedIsNew ? lm.newLimit : lm.editLimit)}</h2>
                <span className={txStyles.badge}>{categoryById(selected).label}</span>
              </header>
              {editorFor(selected, false)}
            </motion.section>
          )}

          {canCreate && (
            <motion.section {...fadeIn(7)} className={`${txStyles.card} ${styles.newCard}`} aria-labelledby="new-title">
              <header className={txStyles.cardHead}>
                <h2 id="new-title">{t(lm.newLimit)}</h2>
                <span className={txStyles.badge}>{t(lm.twoTaps)}</span>
              </header>
              <p className={txStyles.muted}>{t(lm.pickHint)}</p>
              <NewLimitPicker categories={free} palette={palette} dark={dark} onPick={openEditor} />
            </motion.section>
          )}

          <motion.div {...fadeIn(8)}>
            <LimitTipCard tip={tip} onMove={moveLimit} />
          </motion.div>
        </aside>
      </div>

      <div className={txStyles.a11y} role="group" aria-label={t(tc.fontSize)}>
        {t(tc.fontSizeColon)}
        <button type="button" onClick={() => font.changeFont(-1)} disabled={!font.canDecrease} aria-label={t(tc.fontDown)}>
          A−
        </button>
        <button type="button" onClick={() => font.changeFont(1)} disabled={!font.canIncrease} aria-label={t(tc.fontUp)}>
          A+
        </button>
      </div>

      {/* Celular e tablet: novo limite pelo botão "+" */}
      <button type="button" className={txStyles.fab} onClick={openPicker} aria-label={t(lm.newLimit)}>
        <LuPlus size={28} />
      </button>

      {dialog?.mode === 'pick' && (
        <Modal title={t(lm.newLimit)} onClose={() => setDialog(null)}>
          <p className={`${txStyles.muted} ${styles.dialogText}`}>{t(lm.pickCategory)}</p>
          <NewLimitPicker
            categories={free}
            palette={palette}
            dark={dark}
            onPick={(id) => {
              setSelectedId(id);
              setDialog({ mode: 'edit', id });
            }}
          />
        </Modal>
      )}

      {dialog?.mode === 'edit' && (
        <Modal
          title={t(profileBudgets.some((b) => b.id === dialog.id && b.limit > 0) ? lm.editLimit : lm.newLimit)}
          onClose={() => setDialog(null)}
        >
          {editorFor(dialog.id, true)}
        </Modal>
      )}

      {toast && <UndoToast text={toast} onClose={closeToast} />}
    </main>
  );
}
