import { LuSparkles, LuTriangleAlert } from 'react-icons/lu';
import { brl, pct } from '../../../utils/format';
import type { LimitAlert } from '../transactionUtils';
import styles from '../Transactions.module.css';
import { useT } from '../../../i18n';
import { Rich } from '../../../i18n/Rich';
import { txMsg as tm } from '../../../i18n/messages/transactions';

export interface LimitAlertNoteProps {
  alert: LimitAlert;
}

/** Aviso do limite de categoria: "Atenção" a partir de 80%, "Estourou" acima de 100%. */
export function LimitAlertNote({ alert }: LimitAlertNoteProps) {
  const t = useT();
  const over = alert.used > 1;
  return (
    <p className={`${styles.limitNote} ${over ? styles.limitOver : ''}`} role="status">
      {over ? <LuTriangleAlert size={18} aria-hidden="true" /> : <LuSparkles size={18} aria-hidden="true" />}
      <span>
        <b>
          {t(over ? tm.over : tm.attention)}: {pct(alert.used)}
        </b>{' '}
        <Rich msg={tm.ofLimit} vars={{ name: alert.label }} tags={{ b: (x) => <b>{x}</b> }} />{' '}
        {alert.left >= 0.5
          ? t(tm.leftUntilEnd, { value: brl(alert.left, 0) })
          : alert.left > -0.5
            ? t(tm.limitGone)
            : t(tm.overBy, { value: brl(-alert.left, 0) })}
      </span>
    </p>
  );
}
