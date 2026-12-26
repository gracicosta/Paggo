import { GOAL_TYPES, QUICK_GOAL_TYPES } from '../../../data/goalTypes';
import txStyles from '../../Transactions/Transactions.module.css';
import { useT } from '../../../i18n';
import { goalTypeMsg, goalsMsg as gm } from '../../../i18n/messages/goals';

export interface NewGoalPickerProps {
  /** Tipo marcado (no formulário); sem ele, nenhum. */
  selected?: string;
  /** Ids a mostrar (padrão: QUICK_GOAL_TYPES). */
  types?: string[];
  onPick: (typeId: string) => void;
}

/** Grade "O que você quer conquistar?" (mesmo visual da escolha de categoria do Registro rápido). */
export function NewGoalPicker({ selected, types = QUICK_GOAL_TYPES, onPick }: NewGoalPickerProps) {
  const t = useT();
  return (
    <div className={txStyles.catGrid} role="group" aria-label={t(gm.goalType)}>
      {GOAL_TYPES.filter((type) => types.includes(type.id)).map((type) => {
        const Icon = type.icon;
        const on = selected === type.id;
        return (
          <button
            key={type.id}
            type="button"
            className={`${txStyles.catBtn} ${on ? txStyles.catBtnOn : ''}`}
            aria-pressed={selected ? on : undefined}
            onClick={() => onPick(type.id)}
          >
            <span className={txStyles.catIcon} style={{ background: `${type.color}22`, color: type.color }} aria-hidden="true">
              <Icon size={17} />
            </span>
            {type.id === 'casa' ? t(goalTypeMsg.casaShort) : type.id === 'reserva' ? t(goalTypeMsg.reservaShort) : type.label}
          </button>
        );
      })}
    </div>
  );
}
