import { LuCrown, LuSparkles } from 'react-icons/lu';
import type { AiPlanAction } from '../../types/auth';
import { Modal } from '../ui/Modal';
import { RichText } from '../ui/RichText';
import { premiumPrice } from '../../data/plans';
import styles from './Ai.module.css';
import { useT } from '../../i18n';
import { Rich } from '../../i18n/Rich';
import { planModalMsg as pm } from '../../i18n/messages/assistant';
import { planTagMsg } from '../../i18n/messages/onboarding';
import { Button } from '../ui/Button';
import { premiumMsg } from '../../i18n/messages/premium';

/**
 * Janela do "Plano com IA": as 3 ações práticas devolvidas por POST /ai/plan
 * (ou pelo plano local, com os mesmos números da tela).
 */
export function AiPlanModal({
  actions,
  loading,
  blocked,
  onClose,
  onSeePremium,
}: {
  actions: AiPlanAction[];
  loading: boolean;
  /** Mensagem de cota estourada no grátis (Slide 8): mostra o convite do Premium. */
  blocked?: string;
  onClose: () => void;
  /** Cota do grátis acabou: abre a janela do Premium (#23). */
  onSeePremium?: () => void;
}) {
  const t = useT();
  return (
    <Modal title={t(pm.title)} onClose={onClose}>
      <p className={styles.planSub}>
        <LuSparkles size={15} aria-hidden="true" /> {t(pm.sub)}
      </p>
      {loading ? (
        <p className={styles.planLoading} role="status">{t(pm.loading)}</p>
      ) : blocked ? (
        <div className={styles.planBlocked} role="alert">
          <LuCrown size={22} aria-hidden="true" />
          <p>{blocked}</p>
          <small>
            <Rich msg={pm.premium} vars={{ price: premiumPrice() }} tags={{ b: (x) => <b>{x}</b> }} />
          </small>
          {onSeePremium && (
            <Button variant="primary" size="sm" onClick={onSeePremium}>
              <LuCrown size={15} aria-hidden="true" /> {t(premiumMsg.seePremium)}
            </Button>
          )}
        </div>
      ) : (
        <ol className={styles.planList} aria-live="polite">
          {actions.map((a, i) => (
            <li key={i} className={styles.planItem}>
              <span className={styles.planNum} aria-hidden="true">{i + 1}</span>
              <div className={styles.planText}>
                <p><RichText text={a.text} /></p>
                <small>{a.detail}</small>
              </div>
              <span className={`${styles.planTag} ${a.tag === 'Atenção' ? styles.planTagWarn : ''}`}>{planTagMsg[a.tag] ? t(planTagMsg[a.tag]) : a.tag}</span>
            </li>
          ))}
        </ol>
      )}
    </Modal>
  );
}
