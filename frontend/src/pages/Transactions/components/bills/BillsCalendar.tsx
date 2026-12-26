import { LuBell } from 'react-icons/lu';
import type { SubscriptionItem } from '../../../../types/auth';
import { weekdayInitials } from '../../../../utils/dates';
import { REMIND_DAYS, currentMonthKey, daysInMonth, type BillView } from '../../../../utils/billUtils';
import txStyles from '../../Transactions.module.css';
import styles from '../../Bills.module.css';
import { useT, type Msg } from '../../../../i18n';
import { billsMsg as bm } from '../../../../i18n/messages/transactions';

export interface BillsCalendarProps {
  monthKey: string;
  monthName: string;
  views: BillView[];
  subscriptions: SubscriptionItem[];
}

type Mark = 'late' | 'open' | 'paid' | 'sub';
const MARK_LABEL: Record<Mark, Msg> = { late: bm.markLate, open: bm.markOpen, paid: bm.markPaid, sub: bm.markSub };

/** Calendário do mês com uma bolinha em cada dia que tem boleto ou assinatura. */
export function BillsCalendar({ monthKey, monthName, views, subscriptions }: BillsCalendarProps) {
  const t = useT();
  const [y, m] = monthKey.split('-').map(Number);
  const total = daysInMonth(monthKey);
  const firstWeekday = new Date(y, m - 1, 1).getDay();
  const isCurrent = monthKey === currentMonthKey();
  const today = new Date().getDate();

  const marks = new Map<number, { marks: Set<Mark>; names: string[] }>();
  const add = (day: number, mark: Mark, name: string) => {
    const d = Math.min(day, total);
    const entry = marks.get(d) ?? { marks: new Set<Mark>(), names: [] };
    entry.marks.add(mark);
    entry.names.push(name);
    marks.set(d, entry);
  };
  for (const v of views) add(v.day, v.state === 'late' ? 'late' : v.state === 'paid' ? 'paid' : 'open', v.bill.title);
  for (const s of subscriptions) add(s.dueDay, 'sub', s.name);

  const cells: (number | null)[] = [...Array(firstWeekday).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];

  return (
    <section className={`${txStyles.card} ${styles.calendar}`} aria-labelledby="bills-cal-title">
      <header className={txStyles.cardHead}>
        <h2 id="bills-cal-title">{t(bm.calendarOf, { month: monthName })}</h2>
        {isCurrent && <span className={txStyles.badge}>{t(bm.todayIs, { day: today })}</span>}
      </header>

      {/* Leitores de tela recebem a lista de vencimentos; a grade é só visual */}
      <ul className={txStyles.srOnly}>
        {[...marks.entries()]
          .sort((a, b) => a[0] - b[0])
          .map(([d, e]) => (
            <li key={d}>
              {t(bm.calDay, { day: d, names: e.names.join(', '), marks: [...e.marks].map((k) => t(MARK_LABEL[k])).join(', ') })}
            </li>
          ))}
      </ul>
      <div className={styles.days} aria-hidden="true">
        {weekdayInitials().map((w, i) => (
          <span key={i} className={styles.weekday}>
            {w}
          </span>
        ))}
        {cells.map((d, i) => {
          if (d === null) return <span key={`e${i}`} />;
          const entry = marks.get(d);
          const isToday = isCurrent && d === today;
          const past = isCurrent ? d < today : monthKey < currentMonthKey();
          const cls = [
            styles.day,
            past ? styles.dayPast : '',
            isToday ? styles.dayToday : '',
            entry?.marks.has('late') ? styles.dayLate : entry?.marks.has('open') && !isToday ? styles.dayOpen : '',
          ].join(' ');
          return (
            <span key={d} className={cls} title={entry?.names.join(', ')}>
              {d}
              <span className={styles.dots} aria-hidden="true">
                {[...(entry?.marks ?? [])].map((k) => (
                  <i key={k} className={styles[`dot_${k}`]} />
                ))}
              </span>
            </span>
          );
        })}
      </div>

      <ul className={styles.calLegend} aria-label={t(bm.legend)}>
        <li>
          <i className={styles.dot_late} /> {t(bm.legendLate)}
        </li>
        <li>
          <i className={styles.dot_open} /> {t(bm.legendOpen)}
        </li>
        <li>
          <i className={styles.dot_paid} /> {t(bm.legendPaid)}
        </li>
        <li>
          <i className={styles.dot_sub} /> {t(bm.legendSub)}
        </li>
      </ul>

      <p className={styles.bellNote}>
        <span aria-hidden="true">
          <LuBell size={20} />
        </span>
        {t(bm.bellNote, { n: REMIND_DAYS })}
      </p>
    </section>
  );
}
