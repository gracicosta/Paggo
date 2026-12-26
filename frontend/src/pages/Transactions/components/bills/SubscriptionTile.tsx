import { LuCheck, LuPencil, LuTag } from 'react-icons/lu';
import type { SubscriptionItem } from '../../../../types/auth';
import { brl } from '../../../../utils/format';
import { SERVICE_COLOR, SERVICE_LABEL, ddmm, nextCharge, priceCheck, type OfficialPrices } from '../../../../utils/billUtils';
import styles from '../../Bills.module.css';
import { useT } from '../../../../i18n';
import { Rich } from '../../../../i18n/Rich';
import { billsMsg as bm, txCommonMsg as tc } from '../../../../i18n/messages/transactions';

export interface SubscriptionTileProps {
  sub: SubscriptionItem;
  prices: OfficialPrices;
  onEdit: (id: string) => void;
}

/** Cartão de uma assinatura: preço por mês e por ano, próxima cobrança e se existe plano oficial mais barato. */
export function SubscriptionTile({ sub, prices, onEdit }: SubscriptionTileProps) {
  const t = useT();
  const check = priceCheck(sub, prices);
  const color = sub.color || SERVICE_COLOR[sub.service];
  const initial = (sub.service === 'other' ? sub.name : SERVICE_LABEL[sub.service]).trim()[0]?.toUpperCase() ?? '?';
  const label = sub.service === 'other' ? t(bm.subscription) : SERVICE_LABEL[sub.service];

  return (
    <li className={`${styles.sub} ${check?.kind === 'cheaper' ? styles.subWarn : ''}`}>
      <div className={styles.subTop}>
        <span className={styles.brand} style={{ background: color }} aria-hidden="true">
          {initial}
        </span>
        <div className={styles.subName}>
          <b>{sub.name}</b>
          <small>{label}</small>
        </div>
        <button type="button" className={styles.editBtn} onClick={() => onEdit(sub.id)} aria-label={t(tc.editItem, { name: sub.name })} title={t(tc.edit)}>
          <LuPencil size={17} aria-hidden="true" />
        </button>
      </div>

      <p className={styles.subPrice}>
        {brl(sub.price)} <span>{t(bm.perMonthWord)}</span>
      </p>
      <div className={styles.subMeta}>
        <span>
          <Rich msg={bm.nextCharge} vars={{ date: ddmm(nextCharge(sub.dueDay)) }} tags={{ b: (x) => <b>{x}</b> }} />
        </span>
        <span>
          <Rich msg={bm.perYear} vars={{ value: brl(sub.price * 12) }} tags={{ b: (x) => <b>{x}</b> }} />
        </span>
      </div>

      {check?.kind === 'cheaper' && (
        <p className={`${styles.note} ${styles.noteWarn}`}>
          <LuTag size={20} aria-hidden="true" />
          <span>
            <Rich
              msg={bm.cheaper}
              vars={{ plan: check.plan, price: brl(check.price), saves: brl(check.saves) }}
              tags={{ b: (x) => <b>{x}</b> }}
            />
          </span>
        </p>
      )}
      {check?.kind === 'ok' && (
        <p className={`${styles.note} ${styles.noteOk}`}>
          <LuCheck size={20} aria-hidden="true" />
          <span>
            <Rich msg={bm.rightPrice} tags={{ b: (x) => <b>{x}</b> }} />
          </span>
        </p>
      )}
    </li>
  );
}
