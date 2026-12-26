import { useLayoutEffect, useRef } from 'react';

/**
 * Grade de cartões que perde colunas só quando eles não cabem (#75).
 *
 * O CSS continua mandando no número de colunas (4 no computador, 3 no celular pequeno…).
 * Este hook mede o mínimo que cada cartão precisa (a palavra mais longa + o ícone) e, se a soma
 * das colunas passar da largura da grade — letra grande, Aa ou celular estreito —, tira uma coluna
 * de cada vez até caber. Quando cabe, não mexe em nada: o visual normal fica igual.
 *
 * Mede de novo quando a grade muda de tamanho (girar o celular, A+/A−, Aa, idioma, cartão marcado).
 *
 * @example
 * const gridRef = useFitColumns<HTMLDivElement>();
 * <div ref={gridRef} className={styles.goals}>…</div>
 */
export function useFitColumns<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useLayoutEffect(() => {
    const grid = ref.current;
    if (!grid) return;

    const fit = () => {
      grid.style.gridTemplateColumns = ''; // volta ao que o CSS manda
      const style = getComputedStyle(grid);
      if (style.display !== 'grid') return;
      const max = style.gridTemplateColumns.split(' ').length;
      const gap = parseFloat(style.columnGap) || 0;
      const mins = [...grid.children].map((item) => minContentWidth(item as HTMLElement));

      // As colunas do CSS (1fr) podem ter larguras diferentes: cada uma precisa do maior mínimo dela
      const need = (cols: number) => {
        let total = (cols - 1) * gap;
        for (let c = 0; c < cols; c++) {
          let widest = 0;
          for (let i = c; i < mins.length; i += cols) widest = Math.max(widest, mins[i]);
          total += widest;
        }
        return total;
      };

      let cols = max;
      while (cols > 1 && need(cols) > grid.clientWidth + 0.5) cols -= 1;
      if (cols < max) grid.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    };

    fit(); // antes de pintar a tela: sem "pulo" ao abrir o passo

    // Depois, a cada mudança de tamanho (no quadro seguinte, para não brigar com o próprio observador)
    let frame = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(fit);
    });
    // A grade e os cartões: trocar o idioma muda o texto sem mudar a altura da grade
    for (const el of [grid, ...grid.children]) observer.observe(el);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      grid.style.gridTemplateColumns = '';
    };
  }, []);

  return ref;
}

/** Largura mínima do cartão: a palavra mais longa (ou o ícone) mais as margens de dentro. */
function minContentWidth(item: HTMLElement) {
  const previous = item.style.width;
  item.style.width = 'min-content';
  const width = item.getBoundingClientRect().width;
  item.style.width = previous;
  return width;
}
