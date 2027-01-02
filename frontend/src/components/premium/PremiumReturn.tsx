import { useCallback, useEffect, useRef, useState } from 'react';
import { LuCrown } from 'react-icons/lu';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { useAuth } from '../../context/AuthContext';
import { useT } from '../../i18n';
import { premiumMsg as m } from '../../i18n/messages/premium';
import { dayMonthFromIso } from '../../utils/dates';
import { usePremium } from './premiumContext';
import styles from './Premium.module.css';

/** Endereços de volta da página de pagamento (combinados na issue #23). */
const OK = '#premium-ok';
const NOT_DONE = '#premium-cancelado';

/** Quantas vezes pergunta ao servidor se o Premium já ligou, e de quanto em quanto tempo. */
const TRIES = 10;
const WAIT_MS = 3000;

type Step = 'checking' | 'welcome' | 'pending' | 'notDone';

/** Tira o "#premium-ok" do endereço, para a janela não abrir de novo ao recarregar. */
function clearHash() {
  window.history.replaceState(null, '', window.location.pathname + window.location.search);
}

/**
 * Volta da página de pagamento (#23).
 * - `#premium-ok`: o aviso do provedor (webhook) pode chegar uns segundos depois da pessoa,
 *   então o app pergunta ao servidor algumas vezes até o Premium aparecer.
 * - `#premium-cancelado`: a pessoa desistiu; nada mudou na conta.
 */
export function PremiumReturn() {
  const t = useT();
  const { user, refreshUser } = useAuth();
  const openPremium = usePremium();
  const [step, setStep] = useState<Step | null>(null);
  // Cada checagem tem um número; fechar a janela (ou sair da tela) troca o número e a checagem antiga para
  const run = useRef(0);
  const refresh = useRef(refreshUser);
  useEffect(() => {
    refresh.current = refreshUser;
  });

  const check = useCallback(async () => {
    const id = ++run.current;
    setStep('checking');
    for (let i = 0; i < TRIES; i++) {
      const fresh = await refresh.current().catch(() => null);
      if (run.current !== id) return;
      if (fresh?.plan === 'premium') {
        setStep('welcome');
        return;
      }
      await new Promise((r) => setTimeout(r, WAIT_MS));
      if (run.current !== id) return;
    }
    setStep('pending');
  }, []);

  useEffect(() => {
    const onHash = () => {
      const hash = window.location.hash;
      if (hash === OK) {
        clearHash();
        void check();
      } else if (hash === NOT_DONE) {
        clearHash();
        setStep('notDone');
      }
    };
    onHash();
    window.addEventListener('hashchange', onHash);
    return () => {
      window.removeEventListener('hashchange', onHash);
    };
  }, [check]);

  // Saiu da tela no meio da checagem: para de perguntar ao servidor
  useEffect(
    () => () => {
      run.current++;
    },
    [],
  );

  if (!step) return null;

  const close = () => {
    run.current++;
    setStep(null);
  };
  const date = dayMonthFromIso(user?.premiumRenewsAt);
  const crownTitle = (text: string) => (
    <span className={styles.title}>
      <span className={styles.crown} aria-hidden="true">
        <LuCrown size={17} />
      </span>
      {text}
    </span>
  );

  if (step === 'checking') {
    return (
      <Modal size="sm" title={t(m.checkingTitle)} onClose={close}>
        <p className={styles.muted} role="status">
          {t(m.checkingText)}
        </p>
      </Modal>
    );
  }

  if (step === 'welcome') {
    return (
      <Modal size="sm" title={crownTitle(t(m.welcomeTitle))} onClose={close}>
        <p className={styles.lead}>{t(m.premiumRowText)}</p>
        {date && <p className={styles.muted}>{t(m.nextCharge, { date })}</p>}
        <div className={styles.actions}>
          <Button variant="primary" onClick={close} data-autofocus>
            {t(m.start)}
          </Button>
        </div>
      </Modal>
    );
  }

  if (step === 'pending') {
    return (
      <Modal size="sm" title={t(m.pendingTitle)} onClose={close}>
        <p className={styles.lead}>{t(m.pendingText)}</p>
        <div className={styles.actions}>
          <Button variant="primary" onClick={close} data-autofocus>
            {t(m.gotIt)}
          </Button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal size="sm" title={t(m.notDoneTitle)} onClose={close}>
      <p className={styles.lead}>{t(m.notDoneText)}</p>
      <div className={styles.actions}>
        <Button
          variant="primary"
          onClick={() => {
            close();
            openPremium();
          }}
        >
          <LuCrown size={18} aria-hidden="true" /> {t(m.seePremium)}
        </Button>
        <Button variant="secondary" onClick={close} data-autofocus>
          {t(m.notNow)}
        </Button>
      </div>
    </Modal>
  );
}
