import { useCallback, useState, type ReactNode } from 'react';
import { PremiumContext, type PremiumReason } from './premiumContext';
import { PremiumDialog } from './PremiumDialog';
import { PremiumReturn } from './PremiumReturn';

/** Guarda se a janela do Premium está aberta e com qual motivo; fica em volta das telas do app. */
export function PremiumProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState<{ reason?: PremiumReason } | null>(null);
  const openPremium = useCallback((reason?: PremiumReason) => setOpen({ reason }), []);
  const close = useCallback(() => setOpen(null), []);

  return (
    <PremiumContext.Provider value={openPremium}>
      {children}
      {open && <PremiumDialog reason={open.reason} onClose={close} />}
      <PremiumReturn />
    </PremiumContext.Provider>
  );
}
