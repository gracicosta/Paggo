import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { motion } from 'motion/react';
import { LuDownload, LuEllipsisVertical, LuMinus, LuPlus, LuSearch, LuTrash2, LuUpload, LuZap } from 'react-icons/lu';
import { FiChevronDown } from 'react-icons/fi';
import { useTransactions } from '../../context/TransactionsContext';
import { useFinance, useMonthFinance } from '../../context/FinanceContext';
import { useFontStep } from '../../hooks/useFontStep';
import { useToast } from '../../hooks/useToast';
import { useDismiss } from '../../hooks/useDismiss';
import type { PaletteId } from '../../types/prefs';
import type { Transaction, TransactionInput, TransactionKind } from '../../types/transactions';
import { brl, pct } from '../../utils/format';
import { monthName, parseIsoMonth } from '../../utils/dates';
import { fade } from '../../components/animations/fade';
import { SummaryCard, SummaryNote } from '../../components/finance/SummaryCard';
import { BalanceCard, ExpenseCard, IncomeCard } from '../../components/finance/MonthCards';
import { Modal } from '../../components/ui/Modal';
import { apiRequest, isDemoSession } from '../../services/apiClient';
import { TransactionForm } from './TransactionForm';
import { TransactionRow } from './components/TransactionRow';
import { TransactionFilters } from './components/TransactionFilters';
import { CategoryDonut } from './components/CategoryDonut';
import { DeleteConfirm } from './components/DeleteConfirm';
import { UndoToast } from './components/UndoToast';
import { LimitAlertNote } from './components/LimitAlertNote';
import { ViewTabs, type TransactionsView } from './components/ViewTabs';
import { useTransactionFilters } from './hooks/useTransactionFilters';
import { closestLimit, dayLabel, impulseComparison, topCategories, txDescription } from './transactionUtils';
import styles from './Transactions.module.css';
import { Button } from '../../components/ui/Button';
import { useT } from '../../i18n';
import { txCommonMsg as tc, txMsg as tm } from '../../i18n/messages/transactions';

type FormState = { mode: 'new'; kind: TransactionKind } | { mode: 'edit'; tx: Transaction } | null;
type Toast = { text: string; undo?: Transaction };

/** Os blocos desta tela entram um pouco mais rápido que os do painel. */
const FADE = 0.3;
const fadeIn = (i: number) => fade(i, FADE);

export interface TransactionsPageProps {
  /** Mês escolhido no topo ("Novembro 2026"). */
  month: string;
  palette: PaletteId;
  dark: boolean;
  /** Troca para a aba "Limites do mês". */
  onViewChange: (view: TransactionsView) => void;
}

/**
 * Tela de Transações (doc 5.4, TRA-RF01 a RF06): resumo do mês, lista por dia com busca e filtros,
 * registro rápido em 3 toques, editar/excluir com confirmação e "Foi por impulso?".
 * Esta tela só monta as peças: filtros em hooks/, linhas e modais em components/, contas em transactionUtils.
 */
export function TransactionsPage({ month, palette, dark, onViewChange }: TransactionsPageProps) {
  const t = useT();
  const { transactions, addTransaction, updateTransaction, removeTransaction, restoreTransaction, refreshRemote } = useTransactions();
  const { fixedBills } = useFinance();
  // Mesmos números do Dashboard (uma fonte só): o que muda aqui aparece lá na hora
  const summary = useMonthFinance(month);
  const { keys, monthTx, impulses, totalOut, impulseTotal, byCategory: spentMap, categoryBudgets } = summary;

  // Importa extrato OFX/CSV do banco: o servidor converte e o refresh traz a lista nova
  const fileRef = useRef<HTMLInputElement>(null);

  // Celular: os botões do topo somem; Exportar e Importar ficam no menu "⋮" ao lado do título (#48)
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);
  const moreBtnRef = useRef<HTMLButtonElement>(null);
  const moreMenuRef = useRef<HTMLDivElement>(null);
  useDismiss(moreOpen, [moreRef], () => setMoreOpen(false), { escape: true });
  // Ao abrir, o foco vai para a primeira opção (teclado e leitor de tela)
  useEffect(() => {
    if (moreOpen) moreMenuRef.current?.querySelector<HTMLButtonElement>('[role="menuitem"]')?.focus();
  }, [moreOpen]);
  const closeMore = () => {
    setMoreOpen(false);
    moreBtnRef.current?.focus();
  };
  const onMoreKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const items = [...(moreMenuRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? [])];
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === 'Escape' || e.key === 'Tab') {
      if (e.key === 'Escape') e.preventDefault();
      closeMore();
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const next = (i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
      items[next]?.focus();
    }
  };
  const importFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (isDemoSession()) {
      setToast({ text: t(tm.demoReadOnly) });
      return;
    }
    try {
      const content = await file.text();
      const res = await apiRequest<{ imported: number; items: Transaction[] }>('/transactions/import', {
        method: 'POST',
        body: JSON.stringify({ content, filename: file.name }),
      });
      refreshRemote();
      const months = [...new Set(res.items.map((t) => t.date.slice(0, 7)))].sort();
      const label = (k: string) => {
        const { y, m } = parseIsoMonth(k);
        return monthName(new Date(y, m, 1));
      };
      setToast({
        text:
          months.length > 1
            ? t(tm.importedRange, { n: res.imported, from: label(months[0]!), to: label(months[months.length - 1]!) })
            : t(tm.importedMonth, { n: res.imported, month: label(months[0]!) }),
      });
    } catch (err) {
      setToast({ text: err instanceof Error ? err.message : t(tm.importFailed) });
    }
  };

  // Exporta o mês em CSV direto da lista local (mesmos dados da tela — portabilidade LGPD)
  const exportCsv = () => {
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const rows = [
      'data,descricao,valor,tipo,categoria,metodo,impulso',
      ...monthTx.map((t) =>
        [t.date, esc(t.description), t.amount.toFixed(2), t.kind, t.category, t.method, t.impulse ? 'sim' : 'nao'].join(','),
      ),
    ];
    const blob = new Blob(['\uFEFF' + rows.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `paggo-transacoes-${keys.current}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filters = useTransactionFilters(monthTx);
  const { filtered, visibleGroups, hasMore, anyFilter } = filters;
  const [form, setForm] = useState<FormState>(null);
  const [toDelete, setToDelete] = useState<Transaction | null>(null);
  // Some sozinho depois de alguns segundos (mais tempo quando dá para desfazer)
  const [toast, setToast, closeToast] = useToast<Toast>((t) => (t.undo ? 6000 : 3000));
  const font = useFontStep();

  const impulseCompare = impulseComparison(impulseTotal, fixedBills);
  const byCategory = topCategories(spentMap);
  // Total do gráfico "Para onde foi o dinheiro": só gastos (o que foi para o cofrinho não entra)
  const spentTotal = [...spentMap.values()].reduce((s, v) => s + v, 0);
  const limitAlert = closestLimit(categoryBudgets);

  // ---------- Ações ----------
  const save = (input: TransactionInput) => {
    if (form?.mode === 'edit') {
      updateTransaction(form.tx.id, input);
      setToast({ text: t(tm.saved) });
    } else {
      addTransaction(input);
      setToast({ text: t(input.kind === 'receita' ? tm.incomeSaved : tm.expenseSaved, { value: brl(input.amount) }) });
    }
    setForm(null);
  };

  const confirmDelete = () => {
    if (!toDelete) return;
    removeTransaction(toDelete.id);
    setToast({ text: t(tm.deleted, { name: txDescription(toDelete.description) }), undo: toDelete });
    setToDelete(null);
  };

  const editTx = (tx: Transaction) => setForm({ mode: 'edit', tx });
  const showingOtherMonth = !monthTx.length && !!transactions.length;

  return (
    <main className={styles.page} style={{ fontSize: `${font.fontSizePx}px` }}>
      <motion.section {...fadeIn(0)} className={styles.head}>
        <div>
          <h1 className={styles.title}>{t(tm.title)}</h1>
          <p className={styles.subtitle}>{t(tm.subtitle, { month: keys.name })}</p>
        </div>
        <div className={styles.txMenu} ref={moreRef}>
          <button
            ref={moreBtnRef}
            type="button"
            className={styles.txMenuBtn}
            onClick={() => setMoreOpen((open) => !open)}
            aria-haspopup="menu"
            aria-expanded={moreOpen}
            aria-controls="transacoes-mais"
            aria-label={t(tm.moreOptions)}
          >
            <LuEllipsisVertical size={20} aria-hidden="true" />
          </button>
          {moreOpen && (
            <div id="transacoes-mais" ref={moreMenuRef} className={styles.txMenuList} role="menu" aria-label={t(tm.moreMenu)} onKeyDown={onMoreKey}>
              <button
                type="button"
                role="menuitem"
                className={styles.txMenuItem}
                onClick={() => {
                  closeMore();
                  exportCsv();
                }}
              >
                <LuDownload size={18} aria-hidden="true" /> {t(tm.download)}
              </button>
              <button
                type="button"
                role="menuitem"
                className={styles.txMenuItem}
                onClick={() => {
                  closeMore();
                  fileRef.current?.click();
                }}
              >
                <LuUpload size={18} aria-hidden="true" /> {t(tm.importBank)}
              </button>
            </div>
          )}
        </div>
        <div className={styles.cta}>
          <Button
            variant="secondary"
            className={styles.btnIncome}
            onClick={() => setForm({ mode: 'new', kind: 'receita' })}
          >
            <LuPlus size={18} /> {t(tm.newIncome)}
          </Button>
          <Button variant="primary" onClick={() => setForm({ mode: 'new', kind: 'despesa' })}>
            <LuMinus size={18} /> {t(tm.newExpense)}
          </Button>
          <Button variant="secondary" onClick={exportCsv} title={t(tm.exportTitle)}>
            <LuDownload size={17} /> {t(tm.export)}
          </Button>
          <Button
            variant="secondary"
            onClick={() => fileRef.current?.click()}
            title={t(tm.importTitle)}
          >
            <LuUpload size={17} /> {t(tm.import)}
          </Button>
          <input ref={fileRef} type="file" accept=".ofx,.csv,text/csv" hidden onChange={importFile} aria-label={t(tm.statementFile)} />
        </div>
      </motion.section>

      <ViewTabs view="lancamentos" onChange={onViewChange} />

      {/* ---------- Resumo (mesmos cartões do Dashboard) ---------- */}
      <section className={styles.kpis} aria-label={t(tm.summaryOf, { month: keys.name })}>
        <BalanceCard summary={summary} className={styles.kpi} motionProps={fadeIn(1)} />
        <IncomeCard summary={summary} className={styles.kpi} motionProps={fadeIn(2)} />
        <ExpenseCard summary={summary} className={styles.kpi} motionProps={fadeIn(3)} />
        <SummaryCard
          title={t(tm.impulse)}
          icon={LuZap}
          tone="warn"
          value={brl(impulseTotal)}
          className={styles.kpi}
          motionProps={fadeIn(4)}
        >
          <SummaryNote>
            {impulses.length ? (
              <>
                <b>{impulses.length === 1 ? t(tm.onePurchase) : t(tm.purchases, { n: impulses.length })}</b> {t(tm.inMonth)}{' '}
                {impulseCompare ?? t(tm.shareOfOut, { pct: pct(totalOut ? impulseTotal / totalOut : 0) })}
              </>
            ) : (
              t(tm.noImpulse)
            )}
          </SummaryNote>
        </SummaryCard>
      </section>

      <div className={styles.grid}>
        {/* ---------- Lista ---------- */}
        <motion.section {...fadeIn(5)} className={`${styles.card} ${styles.list}`} aria-label={t(tm.list)}>
          <TransactionFilters filters={filters} palette={palette} dark={dark} />

          <p className={styles.srOnly} aria-live="polite">
            {filtered.length === 1 ? t(tm.foundOne) : t(tm.found, { n: filtered.length })}
          </p>

          {visibleGroups.map((g) => (
            <div key={g.date} className={styles.dayGroup}>
              <h3 className={styles.day}>
                <span>{dayLabel(g.date)}</span>
                <span>
                  {g.total >= 0 ? '+' : '−'} {brl(Math.abs(g.total))}
                </span>
              </h3>
              <ul className={styles.rows}>
                {g.items.map((t) => (
                  <TransactionRow
                    key={t.id}
                    transaction={t}
                    palette={palette}
                    dark={dark}
                    onEdit={editTx}
                    onDelete={setToDelete}
                  />
                ))}
              </ul>
            </div>
          ))}

          {!filtered.length && (
            <div className={styles.empty}>
              <span className={styles.emptyIcon} aria-hidden="true">
                <LuSearch size={22} />
              </span>
              {anyFilter ? (
                <>
                  <b>{t(tm.nothingFound)}</b>
                  <button type="button" className={styles.link} onClick={filters.clearFilters}>
                    {t(tm.clearFilters)}
                  </button>
                </>
              ) : (
                <>
                  <b>{t(tm.noneIn, { month: keys.name })}</b>
                  <span>
                    {t(showingOtherMonth ? tm.otherMonth : tm.emptyHint)}
                  </span>
                </>
              )}
            </div>
          )}

          {hasMore && (
            <button type="button" className={styles.more} onClick={filters.showMore}>
              {t(tm.older)} <FiChevronDown size={17} />
            </button>
          )}
        </motion.section>

        {/* ---------- Coluna da direita ---------- */}
        <aside className={styles.side}>
          <motion.section {...fadeIn(6)} className={`${styles.card} ${styles.quick}`} aria-labelledby="quick-title">
            <header className={styles.cardHead}>
              <h2 id="quick-title">{t(tm.quick)}</h2>
              <span className={styles.badge}>{t(tm.threeTaps)}</span>
            </header>
            <TransactionForm
              variant="quick"
              palette={palette}
              dark={dark}
              onSave={(input) => {
                addTransaction(input);
                setToast({ text: t(input.kind === 'receita' ? tm.incomeSaved : tm.expenseSaved, { value: brl(input.amount) }) });
              }}
            />
          </motion.section>

          <motion.section {...fadeIn(7)} className={`${styles.card} ${styles.where}`} aria-labelledby="where-title">
            <header className={styles.cardHead}>
              <h2 id="where-title">{t(tm.where)}</h2>
              <span className={styles.linkStatic}>{keys.name[0].toUpperCase() + keys.name.slice(1)}</span>
            </header>
            {byCategory.length ? (
              <CategoryDonut data={byCategory} total={spentTotal} palette={palette} dark={dark} />
            ) : (
              <p className={styles.muted}>{t(tm.whereEmpty)}</p>
            )}
            {limitAlert && limitAlert.used >= 0.8 && <LimitAlertNote alert={limitAlert} />}
          </motion.section>
        </aside>
      </div>

      <div className={styles.a11y} role="group" aria-label={t(tc.fontSize)}>
        {t(tc.fontSizeColon)}
        <button type="button" onClick={() => font.changeFont(-1)} disabled={!font.canDecrease} aria-label={t(tc.fontDown)}>
          A−
        </button>
        <button type="button" onClick={() => font.changeFont(1)} disabled={!font.canIncrease} aria-label={t(tc.fontUp)}>
          A+
        </button>
      </div>

      {/* Celular e tablet: o registro rápido abre por este botão (com nome, à esquerda do assistente, #53) */}
      <button type="button" className={styles.fab} onClick={() => setForm({ mode: 'new', kind: 'despesa' })}>
        <LuPlus size={24} aria-hidden="true" />
        {t(tm.fab)}
      </button>

      {form && (
        <Modal
          title={t(form.mode === 'edit' ? tm.editTx : form.kind === 'receita' ? tm.newIncome : tm.newExpense)}
          onClose={() => setForm(null)}
        >
          <TransactionForm
            variant="full"
            palette={palette}
            dark={dark}
            initial={form.mode === 'edit' ? form.tx : { kind: form.kind }}
            onSave={save}
            onCancel={() => setForm(null)}
            autoFocus
          />
          {form.mode === 'edit' && (
            <button
              type="button"
              className={styles.deleteLink}
              onClick={() => {
                setToDelete(form.tx);
                setForm(null);
              }}
            >
              <LuTrash2 size={16} /> {t(tm.deleteThis)}
            </button>
          )}
        </Modal>
      )}

      {toDelete && <DeleteConfirm transaction={toDelete} onConfirm={confirmDelete} onCancel={() => setToDelete(null)} />}

      {toast && (
        <UndoToast
          text={toast.text}
          onClose={closeToast}
          onUndo={
            toast.undo
              ? () => {
                  restoreTransaction(toast.undo!);
                  setToast({ text: t(tm.restored) });
                }
              : undefined
          }
        />
      )}
    </main>
  );
}
