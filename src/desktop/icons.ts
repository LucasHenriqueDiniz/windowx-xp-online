export interface Cell {
  c: number;
  r: number;
}

export const CELL = { w: 86, h: 88 };

/**
 * Onde fica cada ícone. Quem foi arrastado fica no lugar escolhido; o resto
 * preenche a primeira coluna livre. Se o lugar não cabe nesta tela, volta para a fila.
 */
export function layoutIcons(ids: string[], moved: Record<string, Cell>, cols: number, rows: number): Record<string, Cell> {
  const out: Record<string, Cell> = {};
  const taken = new Set<string>();
  const key = (c: Cell) => `${c.c},${c.r}`;
  for (const id of ids) {
    const at = Object.hasOwn(moved, id) ? moved[id] : null;
    if (at && at.c >= 0 && at.r >= 0 && at.c < cols && at.r < rows && !taken.has(key(at))) {
      out[id] = at;
      taken.add(key(at));
    }
  }
  let i = 0;
  for (const id of ids) {
    if (out[id]) continue;
    let cell: Cell;
    do {
      cell = { c: Math.floor(i / rows), r: i % rows };
      i++;
    } while (taken.has(key(cell)));
    out[id] = cell;
    taken.add(key(cell));
  }
  return out;
}
