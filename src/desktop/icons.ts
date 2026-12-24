export interface Cell {
  c: number;
  r: number;
}

/** No XP cada ícone ocupava um quadrado de 75 pontos. */
export const CELL = { w: 75, h: 75 };

/**
 * Onde fica cada ícone. Quem foi arrastado fica no lugar escolhido; o resto
 * preenche a primeira coluna livre. Se o lugar não cabe nesta tela, volta para a fila.
 * `corner` começa no canto de baixo, à direita, como a Lixeira do XP.
 */
export function layoutIcons(ids: string[], moved: Record<string, Cell>, cols: number, rows: number, corner?: string): Record<string, Cell> {
  const out: Record<string, Cell> = {};
  const taken = new Set<string>();
  const key = (c: Cell) => `${c.c},${c.r}`;
  const put = (id: string, cell: Cell) => { out[id] = cell; taken.add(key(cell)); };
  for (const id of ids) {
    const at = Object.hasOwn(moved, id) ? moved[id] : null;
    if (at && at.c >= 0 && at.r >= 0 && at.c < cols && at.r < rows && !taken.has(key(at))) put(id, at);
  }
  if (corner && ids.includes(corner) && !out[corner] && !taken.has(key({ c: cols - 1, r: rows - 1 }))) put(corner, { c: cols - 1, r: rows - 1 });
  let i = 0;
  for (const id of ids) {
    if (out[id]) continue;
    let cell: Cell;
    do {
      cell = { c: Math.floor(i / rows), r: i % rows };
      i++;
    } while (taken.has(key(cell)));
    put(id, cell);
  }
  return out;
}
