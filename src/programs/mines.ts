import type { Json } from "@/sync/tree";

/**
 * Campo Minado para jogar junto. A sala guarda só a semente, o primeiro clique,
 * as casas clicadas e as bandeiras. O tabuleiro sai disso por conta, igual em
 * todos os navegadores, e não importa a ordem em que os cliques chegam.
 */
export const LEVELS = [
  { cols: 9, rows: 9, mines: 10 },
  { cols: 16, rows: 16, mines: 40 },
  { cols: 30, rows: 16, mines: 99 },
] as const;

export interface Game {
  seed: number;
  lvl: 0 | 1 | 2;
  first: number | null;
  opened: number[];
  flags: Set<number>;
  t0: number | null;
  t1: number | null;
}

const cellsOf = (raw: unknown, max: number) => {
  if (typeof raw !== "object" || raw === null) return [];
  // Chaves numéricas seguidas voltam do Firebase como lista, com buracos nulos.
  return Object.entries(raw).filter(([, v]) => v === 1).map(([k]) => Number(k)).filter((n) => Number.isInteger(n) && n >= 0 && n < max);
};

export function readGame(raw: Json): Game | null {
  if (typeof raw !== "object" || raw === null || typeof raw.seed !== "number") return null;
  const lvl = raw.lvl === 1 || raw.lvl === 2 ? raw.lvl : 0;
  const total = LEVELS[lvl].cols * LEVELS[lvl].rows;
  const num = (v: unknown) => (typeof v === "number" ? v : null);
  const first = num(raw.first);
  return { seed: raw.seed, lvl, first: first !== null && first >= 0 && first < total ? first : null, opened: cellsOf(raw.o, total), flags: new Set(cellsOf(raw.f, total)), t0: num(raw.t0), t1: num(raw.t1) };
}

export function neighbors(i: number, cols: number, rows: number): number[] {
  const x = i % cols, y = Math.floor(i / cols);
  const out: number[] = [];
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const nx = x + dx, ny = y + dy;
    if ((dx || dy) && nx >= 0 && ny >= 0 && nx < cols && ny < rows) out.push(ny * cols + nx);
  }
  return out;
}

/** Sorteio repetível (mulberry32). */
function random(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** As bombas só existem depois do primeiro clique, que nunca explode e sempre abre espaço. */
export function placeMines(seed: number, lvl: 0 | 1 | 2, first: number): Set<number> {
  const { cols, rows, mines } = LEVELS[lvl];
  const safe = new Set([first, ...neighbors(first, cols, rows)]);
  const free = Array.from({ length: cols * rows }, (_, i) => i).filter((i) => !safe.has(i));
  const next = random(seed);
  for (let i = 0; i < mines; i++) {
    const j = i + Math.floor(next() * (free.length - i));
    [free[i], free[j]] = [free[j], free[i]];
  }
  return new Set(free.slice(0, mines));
}

export interface Board {
  mines: Set<number>;
  numbers: number[];
  open: Set<number>;
  boom: number | null;
  won: boolean;
}

export function solve(game: Game): Board {
  const { cols, rows, mines: count } = LEVELS[game.lvl];
  const total = cols * rows;
  if (game.first === null) return { mines: new Set(), numbers: Array(total).fill(0), open: new Set(), boom: null, won: false };
  const mines = placeMines(game.seed, game.lvl, game.first);
  const numbers = Array.from({ length: total }, (_, i) => neighbors(i, cols, rows).filter((n) => mines.has(n)).length);
  const open = new Set<number>();
  let boom: number | null = null;
  const queue = [game.first, ...game.opened];
  while (queue.length) {
    const i = queue.pop()!;
    if (open.has(i)) continue;
    if (mines.has(i)) {
      boom ??= i;
      continue;
    }
    open.add(i);
    if (numbers[i] === 0) queue.push(...neighbors(i, cols, rows));
  }
  return { mines, numbers, open, boom, won: boom === null && open.size === total - count };
}

/** Clique num número já resolvido: abre os vizinhos sem bandeira. */
export function chord(game: Game, board: Board, i: number): number[] {
  const { cols, rows } = LEVELS[game.lvl];
  const near = neighbors(i, cols, rows);
  if (!board.open.has(i) || near.filter((n) => game.flags.has(n)).length !== board.numbers[i]) return [];
  return near.filter((n) => !game.flags.has(n) && !board.open.has(n));
}
