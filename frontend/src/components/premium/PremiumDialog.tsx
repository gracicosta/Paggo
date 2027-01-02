import { useState } from 'react';
import { LuCheck, LuCrown, LuLock } from 'react-icons/lu';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { useT, type Msg } from '../../i18n';
import { premiumMsg as m } from '../../i18n/messages/premium';
import {
  CHART_MONTHS,
  FREE_AI_CHATS,
  FREE_AI_PLANS,
  FREE_CATEGORY_LIMITS,
  FREE_GOALS,
  FREE_SUBSCRIPTIONS,
  premiumPrice,
} from '../../data/plans';
import { startPremiumCheckout } from '../../services/billingService';
import type { PremiumReason } from './premiumContext';
import styles from './Premium.module.css';

/** Uma linha da comparação: o que é, quanto tem no grátis e no Premium (true = incluído nos dois). */
type Row = { label: Msg; free: string | true; premium: string | true };

/**
 * Janela "Paggo Premium" (#23, opção A): abre por cima da tela de onde a pessoa veio,
 * diz por que abriu e compara os dois planos com as regras do grátis que valem no app.
 * O botão "Assinar" pede ao servidor a página de pagamento; enquanto ela não existe, avisa que chega em breve.
 */
export function PremiumDialog({ reason, onClose }: { reason?: PremiumReason; onClose: () => void }) {
  const t = useT();
  const [busy, setBusy] = useState(false);
  const [soon, setSoon] = useState(false);
  const [failed, setFailed] = useState(false);
  const price = premiumPrice();

  const rows: Row[] = [
    { label: m.rowLimits, free: String(FREE_CATEGORY_LIMITS), premium: t(m.all) },
    { label: m.rowSubs, free: String(FREE_SUBSCRIPTIONS), premium: t(m.unlimited) },
    { label: m.rowGoals, free: String(FREE_GOALS), premium: t(m.unlimited) },
    { label: m.rowChart, free: t(m.months, { n: CHART_MONTHS.free }), premium: t(m.wholeYear) },
    { label: m.rowAiPlan, free: t(m.perMonthN, { n: FREE_AI_PLANS }), premium: t(m.unlimited) },
    { label: m.rowChat, free: t(m.perMonthN, { n: FREE_AI_CHATS }), premium: t(m.unlimited) },
    { label: m.rowA11y, free: true, premium: true },
  ];

  const cell = (value: string | true) =>
    value === true ? (
      <span className={styles.check}>
        <LuCheck size={18} aria-hidden="true" />
        <span className="sr-only">{t(m.included)}</span>
      </span>
    ) : (
      value
    );

  const subscribe = async () => {
    setBusy(true);
    setFailed(false);
    const res = await startPremiumCheckout();
    if ('url' in res) {
      window.location.assign(res.url);
      return;
    }
    setBusy(false);
    // "em breve" some com o botão; uma falha deixa tentar de novo
    if (res.error === 'soon') setSoon(true);
    else setFailed(true);
  };

  return (
    <Modal
      title={
        <span className={styles.title}>
          <span className={styles.crown} aria-hidden="true">
            <LuCrown size={17} />
          </span>
          {t(m.title)}
        </span>
      }
      onClose={onClose}
    >
      {reason && <p className={styles.reason}>{t(reason.msg, reason.vars)}</p>}

      <p className={styles.price}>
        <b>{price}</b> {t(m.perMonth)}
      </p>
      <p className={styles.muted}>{t(m.cancelNote)}</p>

      <div className={styles.compare}>
        <table className={styles.table} aria-label={t(m.compare)}>
          <thead>
            <tr>
              <td />
              <th scope="col">{t(m.free)}</th>
              <th scope="col" className={styles.pro}>
                <span className={styles.proHead}>
                  <LuCrown size={15} aria-hidden="true" /> {t(m.premium)}
                </span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label.pt}>
                <th scope="row">{t(r.label)}</th>
                <td data-label={t(m.free)}>{cell(r.free)}</td>
                <td className={styles.pro} data-label={t(m.premium)}>
                  {cell(r.premium)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {soon && (
        <p className={styles.soon} role="status">
          {t(m.soon)}
        </p>
      )}
      {failed && (
        <p className={styles.reason} role="alert">
          {t(m.failed)}
        </p>
      )}

      <div className={styles.actions}>
        {!soon && (
          <Button variant="primary" onClick={subscribe} disabled={busy}>
            <LuCrown size={18} aria-hidden="true" /> {t(busy ? m.opening : m.subscribe, { price })}
          </Button>
        )}
        <Button variant="secondary" onClick={onClose} data-autofocus>
          {t(m.notNow)}
        </Button>
      </div>

      <p className={styles.secure}>
        <LuLock size={14} aria-hidden="true" /> {t(m.secure)}
      </p>
    </Modal>
  );
}
