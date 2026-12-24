/** Árvore de dados imutável, no mesmo formato do Realtime Database. */
export type Json = string | number | boolean | null | { [key: string]: Json };
export type Tree = { [key: string]: Json };

/** Carimbo de hora. No Firebase quem preenche é o servidor. */
export const NOW = { ".sv": "timestamp" } as const;

const isNode = (v: unknown): v is Tree => typeof v === "object" && v !== null;
const isNow = (v: unknown) => isNode(v) && ".sv" in v;

export const splitPath = (path: string) => path.split("/").filter(Boolean);

export function getIn(tree: Json | undefined, path: string[]): Json {
  let node: Json | undefined = tree;
  for (const key of path) {
    if (!isNode(node)) return null;
    node = node[key];
  }
  return node ?? null;
}

function clean(value: Json, now: number): Json {
  if (isNow(value)) return now;
  if (!isNode(value)) return value;
  const out: Tree = {};
  for (const [k, v] of Object.entries(value)) {
    const c = clean(v, now);
    if (c !== null) out[k] = c;
  }
  return Object.keys(out).length ? out : null;
}

/** Troca um ponto da árvore. `null` apaga, e ramo vazio some, como no Firebase. */
export function setIn(tree: Json, path: string[], value: Json, now: number): Json {
  if (!path.length) return clean(value, now);
  const [head, ...rest] = path;
  const base: Tree = isNode(tree) ? tree : {};
  const next = setIn(base[head] ?? null, rest, value, now);
  if (next === (base[head] ?? null)) return tree;
  const copy = { ...base };
  if (next === null) delete copy[head];
  else copy[head] = next;
  return Object.keys(copy).length ? copy : null;
}
