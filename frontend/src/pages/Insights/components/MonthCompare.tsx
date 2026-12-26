import { brl } from '../../../utils/format';
import styles from '../Insights.module.css';
import { useT } from '../../../i18n';
import { insightsMsg as im } from '../../../i18n/messages/goals';

interface Props {
  prevName: string;
  monthName: string;
  /** Mesmo trecho do mês anterior quando o mês ainda está em andamento (ver summarizeMonth). */
  prevIn: number;
  prevOut: number;
  totalIn: number;
  totalOut: number;
  hint: string;
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Tabela "Comparado com outubro": entrou, saiu e sobrou lado a lado, com uma frase no fim. */
export function MonthCompare({ prevName, monthName, prevIn, prevOut, totalIn, totalOut, hint }: Props) {
  const t = useT();
  const rows = [
    { id: 'in', label: t(im.income), prev: prevIn, now: totalIn, goodWhenUp: true },
    { id: 'out', label: t(im.expense), prev: prevOut, now: totalOut, goodWhenUp: false },
    { id: 'left', label: t(im.left), prev: prevIn - prevOut, now: totalIn - totalOut, goodWhenUp: true },
  ];
  const outDiff = totalOut - prevOut;

  return (
    <section className={`${styles.card} ${styles.panel}`} aria-labelledby="ins-compare">
      <h2 id="ins-compare" className={styles.panelTitle} title={hint}>
        {t(im.comparedWith, { month: prevName })}
      </h2>
      <div className={styles.tableScroll}>
        <table className={styles.compare}>
        <thead>
          <tr>
            <th aria-label={t(im.what)} />
            <th>{cap(prevName)}</th>
            <th>{cap(monthName)}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const up = r.now > r.prev;
            const same = Math.abs(r.now - r.prev) < 0.005;
            const good = up === r.goodWhenUp;
            return (
              <tr key={r.id}>
                <td>{r.label}</td>
                <td>{brl(r.prev)}</td>
                <td className={same ? '' : good ? styles.okText : styles.warnText}>
                  {brl(r.now)}
                  {!same && <span aria-label={t(up ? im.wentUp : im.wentDown)}> {up ? '↑' : '↓'}</span>}
                </td>
              </tr>
            );
          })}
        </tbody>
        </table>
      </div>
      <p className={`${styles.compareNote} ${outDiff <= 0 ? styles.okText : styles.warnText}`}>
        {Math.abs(outDiff) < 0.005
          ? t(im.sameSpent, { month: prevName })
          : outDiff < 0
            ? t(im.lessSpent, { value: brl(-outDiff), month: prevName })
            : t(im.moreSpent, { value: brl(outDiff), month: prevName })}
      </p>
    </section>
  );
}
