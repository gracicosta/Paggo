import { useState } from 'react';
import { motion } from 'motion/react';
import { LuBriefcase, LuCheck, LuHouse, LuPencil } from 'react-icons/lu';
import { useAuth } from '../../context/AuthContext';
import { useFinance } from '../../context/FinanceContext';
import { useTransactions } from '../../context/TransactionsContext';
import { useBillPayment } from '../../hooks/useBillPayment';
import { DEMO_USER_ID } from '../../constants/demo';
import { isDemoSession } from '../../services/apiClient';
import { STORAGE_KEYS, readJson, writeJson } from '../../services/storage';
import { brl } from '../../utils/format';
import { monthLabel, monthsLower, toIsoDate } from '../../utils/dates';
import { fade } from '../../components/animations/fade';
import styles from './Dashboard.module.css';
import w from './WelcomeCard.module.css';
import { Button } from '../../components/ui/Button';
import { tr, useT } from '../../i18n';
import { welcomeCardMsg as wm } from '../../i18n/messages/dashboard';
import { categoryMsg } from '../../i18n/messages/categories';

/** O que a pessoa já respondeu no cartão, por conta (fica só neste navegador). */
interface WelcomeState {
  /** Mês (aaaa-mm) em que tocou em "Fazer depois": o cartão some até o mês seguinte. */
  hiddenMonth?: string;
  /** Mês (aaaa-mm) em que respondeu "Ainda não" ao salário. */
  salaryLaterMonth?: string;
}

/** "Aluguel", "Aluguel e Luz", "Aluguel, Luz e Netflix", "Aluguel, Luz e mais 2". */
function joinNames(names: string[]) {
  if (names.length <= 1) return names[0] ?? '';
  if (names.length <= 3) return tr(wm.and, { list: names.slice(0, -1).join(', '), last: names[names.length - 1] });
  return tr(wm.andMore, { list: names.slice(0, 2).join(', '), n: names.length - 2 });
}

/**
 * "Seu primeiro mês no Paggo" (#29): a conta nova começa sem lançamentos, e este cartão pede para a
 * pessoa confirmar o que já aconteceu no mês. Salário com "Recebi", contas e assinaturas vencidas com
 * "Já paguei", e o primeiro gasto do dia a dia. Só o que ela confirma entra no saldo.
 *
 * Aparece só no mês atual, numa conta de verdade (não na demonstração) que ainda não tem lançamentos
 * de meses anteriores. Cada passo some quando é feito; o cartão some quando não sobra nenhum passo
 * ou com "Fazer depois".
 */
export function WelcomeCard({
  month,
  onNewTransaction,
  onOpenBills,
}: {
  /** Mês escolhido no topo ("Dezembro 2026"): o cartão só aparece no mês atual. */
  month: string;
  onNewTransaction?: () => void;
  onOpenBills?: () => void;
}) {
  const t = useT();
  const { user } = useAuth();
  const { fixedBills, subscriptions } = useFinance();
  const { transactions, addTransaction } = useTransactions();
  const setBillsPaid = useBillPayment();
  const storageKey = STORAGE_KEYS.welcome(user?.id ?? 'visitante');
  const [saved, setSaved] = useState<WelcomeState>(() => readJson<WelcomeState>(storageKey, {}));
  const remember = (patch: WelcomeState) => {
    const next = { ...saved, ...patch };
    setSaved(next);
    writeJson(storageKey, next);
  };

  if (!user || user.id === DEMO_USER_ID || isDemoSession() || month !== monthLabel()) return null;

  const now = new Date();
  const monthKey = toIsoDate(now).slice(0, 7);
  const today = now.getDate();
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const dayInMonth = (day: number) => `${monthKey}-${String(Math.min(Math.max(day, 1), lastDay)).padStart(2, '0')}`;
  const thisMonth = transactions.filter((t) => t.date.startsWith(monthKey));

  // Primeiro mês = nenhum lançamento de meses anteriores (quem já usa o Paggo não vê o cartão)
  const firstMonth = !transactions.some((t) => t.date < `${monthKey}-01`);
  if (!firstMonth || saved.hiddenMonth === monthKey) return null;

  const monthLower = monthsLower()[now.getMonth()];
  const salary = user.profile.salary;
  const payday = user.profile.onboarding?.payday ?? null;

  // 1) Salário: só depois do dia em que a pessoa disse que recebe
  const salaryDone = thisMonth.some((t) => t.kind === 'receita' && t.category === 'salario');
  const showSalary =
    salary > 0 && (payday === null || payday <= today) && !salaryDone && saved.salaryLaterMonth !== monthKey;

  // 2) Contas e assinaturas que já venceram neste mês e ainda não foram confirmadas
  const dueBills = fixedBills.filter((b) => b.dueDay <= today && b.paidMonth !== monthKey);
  const dueSubs = subscriptions.filter(
    (s) => s.dueDay <= today && !thisMonth.some((t) => t.kind === 'despesa' && t.description === s.name),
  );
  const dueNames = [...dueBills.map((b) => b.title), ...dueSubs.map((s) => s.name)];
  const dueTotal = dueBills.reduce((a, b) => a + b.value, 0) + dueSubs.reduce((a, s) => a + s.price, 0);
  const dueDays = [...new Set([...dueBills.map((b) => b.dueDay), ...dueSubs.map((s) => s.dueDay)])];
  const one = dueNames.length === 1;
  const dueText =
    dueDays.length === 1
      ? t(one ? wm.dueOneDay : wm.dueManyOneDay, { day: dueDays[0] })
      : t(one ? wm.dueOneMonth : wm.dueManyMonth);

  // 3) Primeiro gasto do dia a dia (o que não é boleto nem assinatura)
  const hasDailyExpense = thisMonth.some(
    (t) => t.kind === 'despesa' && t.method !== 'boleto' && t.category !== 'assinaturas',
  );

  if (!showSalary && dueNames.length === 0 && hasDailyExpense) return null;

  const confirmSalary = () =>
    addTransaction({
      kind: 'receita',
      amount: salary,
      date: payday ? dayInMonth(payday) : toIsoDate(now),
      description: tr(categoryMsg.salario),
      category: 'salario',
      method: 'deposito',
      impulse: false,
    });

  const confirmBills = () => {
    if (dueBills.length) setBillsPaid(dueBills, monthKey, true);
    for (const s of dueSubs) {
      addTransaction({
        kind: 'despesa',
        amount: s.price,
        date: dayInMonth(s.dueDay),
        description: s.name,
        category: 'assinaturas',
        method: 'credito',
        impulse: false,
      });
    }
  };

  return (
    <motion.section {...fade(1)} className={`${styles.card} ${w.card}`} aria-labelledby="welcome-title">
      <div className={w.head}>
        <div className={w.intro}>
          <span className={w.kicker}>{t(wm.kicker)}</span>
          <h2 id="welcome-title" className={w.title}>
            {t(wm.title, { month: monthLower })}
          </h2>
          <p className={w.lead}>{t(wm.lead)}</p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          className={`${styles.ctaBtn} ${w.later}`}
          onClick={() => remember({ hiddenMonth: monthKey })}
        >
          {t(wm.later)}
        </Button>
      </div>

      <ul className={w.steps}>
        {showSalary && (
          <li className={w.step}>
            <span className={`${w.icon} ${w.iconOk}`} aria-hidden="true">
              <LuBriefcase size={20} />
            </span>
            <div className={w.text}>
              <strong>
                {t(wm.salary, { month: monthLower })} · <span className={w.money}>{brl(salary)}</span>
              </strong>
              <span>{payday ? t(wm.salaryPayday, { day: payday }) : t(wm.salaryAsk)}</span>
            </div>
            <div className={w.actions}>
              <Button
                variant="primary"
                size="sm"
                className={styles.ctaBtn}
                onClick={confirmSalary}
                aria-label={t(wm.receivedLabel, { month: monthLower })}
              >
                <LuCheck size={17} aria-hidden="true" /> {t(wm.received)}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                className={styles.ctaBtn}
                onClick={() => remember({ salaryLaterMonth: monthKey })}
                aria-label={t(wm.notYetLabel)}
              >
                {t(wm.notYet)}
              </Button>
            </div>
          </li>
        )}

        {dueNames.length > 0 && (
          <li className={w.step}>
            <span className={`${w.icon} ${w.iconBill}`} aria-hidden="true">
              <LuHouse size={20} />
            </span>
            <div className={w.text}>
              <strong>
                {joinNames(dueNames)} · <span className={w.money}>{brl(dueTotal)}</span>
              </strong>
              <span>{dueText}</span>
            </div>
            <div className={w.actions}>
              <Button
                variant="primary"
                size="sm"
                className={styles.ctaBtn}
                onClick={confirmBills}
                aria-label={t(wm.paidLabel, { names: joinNames(dueNames) })}
              >
                <LuCheck size={17} aria-hidden="true" /> {t(wm.paid)}
              </Button>
              {dueNames.length > 1 && onOpenBills && (
                <Button
                  variant="secondary"
                  size="sm"
                  className={styles.ctaBtn}
                  onClick={onOpenBills}
                  aria-label={t(wm.oneByOneLabel)}
                >
                  {t(wm.oneByOne)}
                </Button>
              )}
            </div>
          </li>
        )}

        {!hasDailyExpense && (
          <li className={w.step}>
            <span className={`${w.icon} ${w.iconWarn}`} aria-hidden="true">
              <LuPencil size={20} />
            </span>
            <div className={w.text}>
              <strong>{t(wm.firstExpense)}</strong>
              <span>{t(wm.firstExpenseText)}</span>
            </div>
            {onNewTransaction && (
              <div className={w.actions}>
                <Button variant="secondary" size="sm" className={styles.ctaBtn} onClick={onNewTransaction}>
                  {t(wm.newTransaction)}
                </Button>
              </div>
            )}
          </li>
        )}
      </ul>
    </motion.section>
  );
}
