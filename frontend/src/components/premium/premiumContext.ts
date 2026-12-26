import { createContext, useContext } from 'react';
import type { Msg, MsgVars } from '../../i18n';

/** Por que a janela do Premium abriu ("Você já tem 3 metas…"). Sem motivo, ela só apresenta o plano. */
export interface PremiumReason {
  msg: Msg;
  vars?: MsgVars;
}

export const PremiumContext = createContext<(reason?: PremiumReason) => void>(() => {});

/**
 * Abre a janela do Premium de qualquer tela do app (#23).
 *
 * @example
 * const openPremium = usePremium();
 * openPremium({ msg: premiumMsg.reasonGoals, vars: { n: 3 } });
 */
export const usePremium = () => useContext(PremiumContext);
