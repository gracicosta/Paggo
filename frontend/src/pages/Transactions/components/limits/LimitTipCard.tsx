import { LuArrowLeftRight, LuLightbulb } from 'react-icons/lu';
import { brlInt } from '../../../../utils/format';
import type { LimitTip } from '../../limitUtils';
import styles from '../../Limits.module.css';
import { useT } from '../../../../i18n';
import { Rich } from '../../../../i18n/Rich';
import { limitsMsg as lm, txCommonMsg as tc } from '../../../../i18n/messages/transactions';

export interface LimitTipCardProps {
  tip: LimitTip;
  /** Botão da dica "mover": tira `amount` do limite de `fromId` e põe no de `toId`. */
  onMove: (fromId: string, toId: string, amount: number) => void;
}

/** "Dica do Paggo": uma sugestão em linguagem simples, conforme como os limites estão. */
export function LimitTipCard({ tip, onMove }: LimitTipCardProps) {
  const t = useT();
  let text: React.ReactNode;
  switch (tip.kind) {
    case 'move':
      text = (
        <Rich
          msg={lm.tipMove}
          vars={{ over: tip.over.label, value: brlInt(tip.amount), from: tip.from.label, left: brlInt(tip.from.left) }}
          tags={{ b: (x) => <b>{x}</b> }}
        />
      );
      break;
    case 'over':
      text = (
        <Rich
          msg={lm.tipOver}
          vars={{ over: tip.over.label, value: brlInt(-tip.over.left), name: tip.over.label.toLowerCase() }}
          tags={{ b: (x) => <b>{x}</b> }}
        />
      );
      break;
    case 'warn':
      text =
        tip.row.left <= 0.5 ? (
          <Rich msg={lm.tipGone} vars={{ name: tip.row.label }} tags={{ b: (x) => <b>{x}</b> }} />
        ) : (
        <>
          <Rich msg={lm.tipWarn} vars={{ name: tip.row.label, pct: Math.round(tip.row.used * 100) }} tags={{ b: (x) => <b>{x}</b> }} />
          {tip.perDay > 0 ? (
            <>
              {' '}
              <Rich msg={lm.tipPerDay} vars={{ value: brlInt(tip.perDay) }} tags={{ b: (x) => <b>{x}</b> }} />
            </>
          ) : null}
        </>
      );
      break;
    case 'ok':
      text = <>{t(lm.tipOk)}</>;
      break;
    default:
      text = <>{t(lm.tipStart)}</>;
  }

  return (
    <section className={styles.tip} aria-labelledby="tip-title">
      <h2 id="tip-title">
        <LuLightbulb size={19} aria-hidden="true" /> {t(tc.paggoTip)}
      </h2>
      <p>{text}</p>
      {tip.kind === 'move' && (
        <button type="button" onClick={() => onMove(tip.from.id, tip.over.id, tip.amount)}>
          <LuArrowLeftRight size={15} /> {t(lm.moveBtn, { value: brlInt(tip.amount), from: tip.from.label, to: tip.over.label })}
        </button>
      )}
    </section>
  );
}
