import { LuTrendingDown, LuTrendingUp, LuWallet } from 'react-icons/lu';
import type { HTMLMotionProps } from 'motion/react';
import type { MonthSummary } from '../../data/financeSummary';
import { brl, signedBrl } from '../../utils/format';
import { tr } from '../../i18n';
import { dashMsg as dm } from '../../i18n/messages/dashboard';
import { DeltaBadge } from './DeltaBadge';
import { SummaryCard } from './SummaryCard';

interface CardProps {
  summary: MonthSummary;
  className?: string;
  motionProps?: HTMLMotionProps<'article'>;
}

/** Selo do saldo: diferença para o mês anterior. Também usado no cartão grande do Dashboard. */
export const BalanceDelta = ({ summary: s, onHero = true }: { summary: MonthSummary; onHero?: boolean }) => (
  <DeltaBadge
    now={s.balance}
    before={s.prevIn - s.prevOut}
    goodWhen="up"
    prevName={s.keys.prevName}
    hint={s.vsPrevHint}
    onHero={onHero}
  />
);

/** "Saldo do mês" (cartão roxo). */
export const BalanceCard = ({ summary, className, motionProps }: CardProps) => (
  <SummaryCard title={tr(dm.balance)} icon={LuWallet} hero value={signedBrl(summary.balance)} className={className} motionProps={motionProps}>
    <BalanceDelta summary={summary} />
  </SummaryCard>
);

/** "Entrou": receitas do mês. */
export const IncomeCard = ({ summary: s, className, motionProps }: CardProps) => (
  <SummaryCard title={tr(dm.income)} icon={LuTrendingUp} tone="ok" value={brl(s.totalIn)} className={className} motionProps={motionProps}>
    <DeltaBadge
      now={s.totalIn}
      before={s.prevIn}
      goodWhen="up"
      prevName={s.keys.prevName}
      hint={s.vsPrevHint}
      detail={s.incomes.length === 1 ? tr(dm.oneIncome) : tr(dm.incomes, { n: s.incomes.length })}
    />
  </SummaryCard>
);

/** "Saiu": despesas do mês. */
export const ExpenseCard = ({ summary: s, className, motionProps }: CardProps) => (
  <SummaryCard title={tr(dm.expense)} icon={LuTrendingDown} tone="bad" value={brl(s.totalOut)} className={className} motionProps={motionProps}>
    <DeltaBadge
      now={s.totalOut}
      before={s.prevOut}
      goodWhen="down"
      prevName={s.keys.prevName}
      hint={s.vsPrevHint}
      detail={s.expenses.length === 1 ? tr(dm.oneExpense) : tr(dm.expenses, { n: s.expenses.length })}
    />
  </SummaryCard>
);
