import { LuPencil, LuZap } from 'react-icons/lu';
import { categoryById } from '../../../../data/transactionCategories';
import type { PaletteId } from '../../../../types/prefs';
import { brl, brlInt } from '../../../../utils/format';
import { Pill } from '../../../../components/finance/Pill';
import { catColor } from '../../transactionUtils';
import { STATUS_LABEL, STATUS_SYMBOL, type LimitRowData } from '../../limitUtils';
import styles from '../../Limits.module.css';
import { useT } from '../../../../i18n';
import { Rich } from '../../../../i18n/Rich';
import { limitsMsg as lm } from '../../../../i18n/messages/transactions';

export interface LimitRowProps {
  row: LimitRowData;
  /** Dias que faltam no mês (0 = mês que já passou). */
  days: number;
  /** Linha aberta no cartão "Editar limite". */
  selected: boolean;
  palette: PaletteId;
  dark: boolean;
  onEdit: (id: string) => void;
}

const PILL_TONE = { ok: 'ok', warn: 'warn', bad: 'bad' } as const;
const FILL = { ok: styles.fillOk, warn: styles.fillWarn, bad: styles.fillBad };

/** Uma categoria: gasto de limite, selo da faixa, barra com a marca dos 80% e uma frase simples. */
export function LimitRow({ row, days, selected, palette, dark, onEdit }: LimitRowProps) {
  const t = useT();
  const cat = categoryById(row.id);
  const Icon = cat.icon;
  const color = catColor(row.id, palette, dark);
  const percent = Math.round(row.used * 100);

  let note: React.ReactNode;
  if (row.left < -0.5) {
    note = (
      <>
        <LuZap size={14} aria-hidden="true" />{' '}
        <Rich
          msg={lm.noteOver}
          vars={{ value: brl(-row.left), name: row.label.toLowerCase() }}
          tags={{ b: (x) => <b className={styles.overText}>{x}</b> }}
        />
      </>
    );
  } else if (row.left <= 0.5) {
    note = <>{t(lm.noteGone)}</>;
  } else if (row.status === 'warn' && days > 0) {
    note = (
      <>
        <Rich msg={lm.notePerDay} vars={{ value: brl(row.left), perDay: brlInt(row.left / days) }} tags={{ b: (x) => <b>{x}</b> }} />
      </>
    );
  } else {
    note = (
      <>
        <Rich msg={lm.noteLeft} vars={{ value: brl(row.left) }} tags={{ b: (x) => <b>{x}</b> }} />
        {row.status === 'ok' ? t(lm.noteOk) : ''}
      </>
    );
  }

  return (
    <li className={`${styles.limitRow} ${selected ? styles.limitRowOn : ''}`}>
      <button
        type="button"
        className={styles.limitOpen}
        onClick={() => onEdit(row.id)}
        aria-label={t(lm.rowLabel, { name: row.label, spent: brl(row.spent), limit: brl(row.limit), pct: percent, status: t(STATUS_LABEL[row.status]) })}
      >
        <span className={styles.limitIcon} style={{ background: `${color}22`, color }} aria-hidden="true">
          <Icon size={19} />
        </span>
        {/* Nome e selo dividem a linha; com a letra grande o selo desce em vez de cobrir o valor (#57) */}
        <span className={styles.limitTop}>
          <span className={styles.limitName}>
            <b>{row.label}</b>
            <span>
              <Rich
                msg={lm.spentOf}
                vars={{ spent: brl(row.spent), limit: brlInt(row.limit) }}
                tags={{ b: (x) => <strong>{x}</strong>, a: (x) => <span className={styles.amount}>{x}</span> }}
              />
            </span>
          </span>
          <span className={styles.limitPct}>
            <Pill tone={PILL_TONE[row.status]}>
              <span aria-hidden="true">{STATUS_SYMBOL[row.status]}</span> {t(STATUS_LABEL[row.status])}
            </Pill>
            {percent}%
          </span>
        </span>
        <span className={styles.track} aria-hidden="true">
          <span className={`${styles.fill} ${FILL[row.status]}`} style={{ width: `${Math.min(100, row.used * 100)}%` }} />
          <span className={styles.mark80} />
        </span>
        <span className={styles.limitNote}>{note}</span>
      </button>
      <span className={styles.limitEdit} aria-hidden="true">
        <LuPencil size={16} />
      </span>
    </li>
  );
}
