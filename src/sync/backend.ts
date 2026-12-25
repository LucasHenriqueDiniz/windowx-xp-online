import type { Json } from "./tree";

/** Caminho dentro da sala ("win/w3/x") e o valor novo. `null` apaga. */
export type Patch = Record<string, Json>;

export type Link = "connecting" | "online" | "offline" | "denied";

export interface ChildWatcher {
  set(key: string, value: Json): void;
  remove(key: string): void;
}

/**
 * Onde a sala mora. Há dois: a memória deste navegador (LocalBackend) e o
 * Firebase (FirebaseBackend). O resto do programa não sabe qual está usando.
 */
export interface Backend {
  /** Hora do servidor, para comparar com os carimbos. */
  now(): number;
  patch(values: Patch): Promise<boolean>;
  /** Grava só se o lugar estiver vazio. */
  claim(path: string, value: Json): Promise<boolean>;
  /** Muda um valor a partir do que está lá agora, mesmo que outra pessoa mexa no mesmo instante. */
  change(path: string, next: (current: Json) => Json, showNow?: boolean): Promise<boolean>;
  watch(path: string, cb: (value: Json) => void): () => void;
  watchChildren(path: string, w: ChildWatcher): () => void;
  close(): void;
}
