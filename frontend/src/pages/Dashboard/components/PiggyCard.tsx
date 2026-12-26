import { motion } from 'motion/react';
import { LuPlus } from 'react-icons/lu';
import type { useGoals } from '../../../hooks/useGoals';
import { brl, formatNumber, pct } from '../../../utils/format';
import { seriesColor } from '../../../utils/palette';
import type { PaletteId } from '../../../types/prefs';
import { fade } from '../../../components/animations/fade';
import { GOAL_COLORS } from '../dashboardUtils';
import styles from '../Dashboard.module.css';
import { useT } from '../../../i18n';
import { dashMsg as dm } from '../../../i18n/messages/dashboard';
import { usePremium } from '../../../components/premium/premiumContext';
import { premiumMsg } from '../../../i18n/messages/premium';
import { FREE_GOALS } from '../../../data/plans';

type Goal = ReturnType<typeof useGoals>['totals']['active'][number];

/** Até 3 cofrinhos em andamento (os mesmos dados da aba Metas) e o atalho para criar outro. */
export function PiggyCard({
  goals,
  canCreateGoal,
  palette,
  dark,
  onOpenGoals,
}: {
  /** Cofrinhos em andamento (useGoals().totals.active). */
  goals: Goal[];
  canCreateGoal: boolean;
  palette: PaletteId;
  dark: boolean;
  onOpenGoals?: () => void;
}) {
  const t = useT();
  const openPremium = usePremium();
  return (
    <motion.article {...fade(7)} className={`${styles.card} ${styles.listCard}`}>
      <header className={styles.cardHead}>
        <h3>{t(dm.piggyTitle)}</h3>
        <button type="button" className={styles.link} onClick={onOpenGoals}>
          <LuPlus size={14} /> {t(dm.newGoal)}
        </button>
      </header>
      {goals.slice(0, 3).map((g, i) => {
        const Icon = g.type.icon;
        const color = seriesColor(palette, dark, i, g.color || GOAL_COLORS[i % GOAL_COLORS.length]);
        return (
          <button key={g.id} type="button" className={`${styles.row} ${styles.rowButton}`} onClick={onOpenGoals}>
            <span className={styles.rowIcon} style={{ background: `${color}1f` }}>
              <Icon size={19} color={color} />
            </span>
            <div className={styles.rowText}>
              {g.title}
              <small>
                {t(dm.savedOf, { saved: brl(g.saved, 0), target: formatNumber(g.target) })}
              </small>
            </div>
            <span className={styles.rowValue} style={{ color }}>
              {pct(g.progress)}
            </span>
          </button>
        );
      })}
      {goals.length < 4 && (
        <button
          type="button"
          className={`${styles.row} ${styles.rowButton} ${styles.newRow}`}
          onClick={canCreateGoal ? onOpenGoals : () => openPremium({ msg: premiumMsg.reasonGoals, vars: { n: FREE_GOALS } })}
        >
          <span className={`${styles.rowIcon} ${styles.toneSoft}`}>
            <LuPlus size={17} color="#7c3aed" />
          </span>
          <div className={`${styles.rowText} ${styles.muted}`}>
            {t(canCreateGoal ? dm.newPiggy : dm.morePiggiesPremium)}
            <small>{t(dm.piggyExamples)}</small>
          </div>
        </button>
      )}
    </motion.article>
  );
}
