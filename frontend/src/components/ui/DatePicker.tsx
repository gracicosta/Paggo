import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { LuCalendar, LuChevronLeft, LuChevronRight } from 'react-icons/lu';
import { useDismiss } from '../../hooks/useDismiss';
import { addDays, addMonths, fromIsoDate, fullDate, monthYear, monthsShort, toIsoDate, weekdayInitials } from '../../utils/dates';
import { getLang, tr, useT } from '../../i18n';
import { datesMsg } from '../../i18n/messages/dates';
import styles from './Pickers.module.css';

/** Altura aproximada do cartão aberto, para decidir se abre para cima. */
const POP_HEIGHT = 380;

/** "Hoje, 27/11", "Ontem, 26/11" ou "25/11/2026" · em inglês "Today, Nov 27" ou "Nov 25, 2026" (sem 11/25, que confunde) */
function shortLabel(iso: string) {
  const today = toIsoDate(new Date());
  const [y, m, d] = iso.split('-');
  const en = getLang() === 'en';
  const dm = en ? `${monthsShort()[Number(m) - 1]} ${Number(d)}` : `${d}/${m}`;
  if (iso === today) return `${tr(datesMsg.today)}, ${dm}`;
  if (iso === toIsoDate(addDays(new Date(), -1))) return `${tr(datesMsg.yesterday)}, ${dm}`;
  return en ? `${dm}, ${y}` : `${d}/${m}/${y}`;
}

/**
 * Calendário de dias no visual do Paggo (mesmo estilo do calendário de mês do onboarding e do topo),
 * no lugar do calendário do navegador. Não deixa escolher datas depois de `max`.
 * Teclado: setas mudam o dia (←→ 1 dia, ↑↓ 1 semana), PageUp/PageDown mudam o mês,
 * Enter escolhe, Esc fecha só o calendário.
 */
export function DatePicker({
  value,
  max,
  onChange,
  label,
}: {
  value: string;
  max: string;
  onChange: (iso: string) => void;
  label?: string;
}) {
  const t = useT();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  // Dia com foco dentro do calendário (o mês mostrado é o dele)
  const [focusDay, setFocusDay] = useState(() => fromIsoDate(value));
  const [pos, setPos] = useState<{ left: number; top?: number; bottom?: number }>({ left: 0 });

  const maxDate = fromIsoDate(max);
  const clampMax = (d: Date) => (d > maxDate ? maxDate : d);
  const viewY = focusDay.getFullYear();
  const viewM = focusDay.getMonth();

  const close = (focusTrigger = true) => {
    setOpen(false);
    if (focusTrigger) triggerRef.current?.focus();
  };

  const toggle = () => {
    if (!open) setFocusDay(fromIsoDate(value));
    setOpen((v) => !v);
  };

  const choose = (d: Date) => {
    onChange(toIsoDate(d));
    close();
  };

  // Posição fixa na tela (não é cortado pela janela); abre para cima se faltar espaço
  useLayoutEffect(() => {
    if (!open || !triggerRef.current) return;
    const r = triggerRef.current.getBoundingClientRect();
    const width = Math.min(300, window.innerWidth - 24);
    const left = Math.max(12, Math.min(r.left, window.innerWidth - 12 - width));
    const below = window.innerHeight - r.bottom;
    setPos(below < POP_HEIGHT && r.top > below ? { left, bottom: window.innerHeight - r.top + 6 } : { left, top: r.bottom + 6 });
  }, [open]);

  // Fecha ao clicar fora, rolar a página ou mudar o tamanho da janela
  useDismiss(open, [triggerRef, popRef], () => setOpen(false), { scrollAndResize: true });

  // O foco acompanha o dia destacado
  useEffect(() => {
    if (!open) return;
    popRef.current?.querySelector<HTMLButtonElement>(`button[data-day="${toIsoDate(focusDay)}"]`)?.focus();
  }, [open, focusDay]);

  const onDayKey = (e: React.KeyboardEvent) => {
    const moves: Record<string, () => Date> = {
      ArrowLeft: () => addDays(focusDay, -1),
      ArrowRight: () => addDays(focusDay, 1),
      ArrowUp: () => addDays(focusDay, -7),
      ArrowDown: () => addDays(focusDay, 7),
      PageUp: () => addMonths(focusDay, -1),
      PageDown: () => addMonths(focusDay, 1),
      Home: () => addDays(focusDay, -focusDay.getDay()),
      End: () => addDays(focusDay, 6 - focusDay.getDay()),
    };
    if (moves[e.key]) {
      e.preventDefault();
      setFocusDay(clampMax(moves[e.key]()));
    }
  };

  // Semanas do mês mostrado, começando no domingo
  const first = new Date(viewY, viewM, 1);
  const start = addDays(first, -first.getDay());
  const lastOfMonth = new Date(viewY, viewM + 1, 0);
  const weeks = Math.ceil((first.getDay() + lastOfMonth.getDate()) / 7);
  const days = Array.from({ length: weeks * 7 }, (_, i) => addDays(start, i));
  const todayIso = toIsoDate(new Date());
  const canNext = new Date(viewY, viewM + 1, 1) <= maxDate;

  return (
    <div className={styles.dpWrap}>
      <button
        ref={triggerRef}
        type="button"
        className={`${styles.dpTrigger} ${open ? styles.dpTriggerOpen : ''}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={t(datesMsg.changeDate, { label: label ?? t(datesMsg.date), date: shortLabel(value) })}
        onClick={toggle}
      >
        <LuCalendar size={16} aria-hidden="true" />
        <span>{shortLabel(value)}</span>
      </button>

      {open && (
        <div
          ref={popRef}
          className={`${styles.dp} ${pos.bottom !== undefined ? styles.dpUp : ''}`}
          style={{ left: pos.left, top: pos.top, bottom: pos.bottom }}
          role="dialog"
          aria-label={t(datesMsg.chooseDate)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              // Fecha só o calendário, não a janela de transação
              e.preventDefault();
              e.stopPropagation();
              close();
            }
          }}
        >
          <div className={styles.dpHead}>
            <button
              type="button"
              className={styles.dpNav}
              onClick={() => setFocusDay(addMonths(focusDay, -1))}
              aria-label={t(datesMsg.prevMonth)}
            >
              <LuChevronLeft size={18} />
            </button>
            <strong aria-live="polite">
              {monthYear(viewM, viewY)}
            </strong>
            <button
              type="button"
              className={styles.dpNav}
              onClick={() => setFocusDay(clampMax(addMonths(focusDay, 1)))}
              disabled={!canNext}
              aria-label={t(datesMsg.nextMonth)}
            >
              <LuChevronRight size={18} />
            </button>
          </div>

          <div className={styles.dpGrid} role="grid" aria-label={monthYear(viewM, viewY)}>
            {weekdayInitials().map((w, i) => (
              <span key={i} className={styles.dpWeek} aria-hidden="true">
                {w}
              </span>
            ))}
            {days.map((d) => {
              const iso = toIsoDate(d);
              const outside = d.getMonth() !== viewM;
              const future = d > maxDate;
              const selected = iso === value;
              const focused = iso === toIsoDate(focusDay);
              return (
                <button
                  key={iso}
                  type="button"
                  data-day={iso}
                  tabIndex={focused ? 0 : -1}
                  disabled={future}
                  aria-pressed={selected}
                  aria-label={`${fullDate(d)}${iso === todayIso ? t(datesMsg.todaySuffix) : ''}`}
                  className={[
                    styles.dpDay,
                    outside ? styles.dpOutside : '',
                    iso === todayIso ? styles.dpToday : '',
                    selected ? styles.dpOn : '',
                  ].join(' ')}
                  onKeyDown={onDayKey}
                  onClick={() => choose(d)}
                >
                  {d.getDate()}
                </button>
              );
            })}
          </div>

          <div className={styles.dpFoot}>
            <button type="button" className={styles.dpLink} onClick={() => choose(addDays(new Date(), -1))}>
              {t(datesMsg.yesterday)}
            </button>
            <button type="button" className={styles.dpLink} onClick={() => choose(new Date())}>
              {t(datesMsg.today)}
            </button>
            <button type="button" className={`${styles.dpLink} ${styles.dpLinkMuted}`} onClick={() => close()}>
              {t(datesMsg.close)}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
