import type { Json } from "./tree";

/**
 * O Windows de todos reinicia de tempos em tempos, e tudo volta ao começo. É o que
 * impede a bagunça de durar para sempre e o banco de encher.
 */
export const LIFE = 20 * 60_000;
/** Aviso de desligamento antes da hora. */
export const WARNING = 60_000;
/** Entre um reinício e outro, para ninguém ficar derrubando o computador sem parar. */
export const REST = 5 * 60_000;

/** O que derrubou: 0 a hora chegou, 1 alguém desligou, 2 alguém quebrou, 3 restauração do sistema. */
export type Cause = 0 | 1 | 2 | 3;

export interface World {
  at: number;
  k: Cause;
  by: string;
}

export function readWorld(raw: Json): World | null {
  if (typeof raw !== "object" || raw === null || typeof raw.at !== "number") return null;
  return { at: raw.at, k: raw.k === 1 || raw.k === 2 || raw.k === 3 ? raw.k : 0, by: typeof raw.by === "string" ? raw.by : "" };
}

/** Quanto falta para reiniciar, em milissegundos. */
export const timeLeft = (world: World, now: number) => world.at + LIFE - now;

/** Todo navegador vigia a hora; o primeiro da lista age, e os outros esperam um pouco mais, caso ele tenha sumido. */
export const shouldRestart = (world: World, now: number, rank: number) => timeLeft(world, now) < -3000 * Math.max(0, rank);
