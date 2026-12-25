import type { Backend, ChildWatcher, Patch } from "./backend";
import { getIn, setIn, splitPath, type Json, type Tree } from "./tree";

interface Watcher {
  path: string[];
  last: Json;
  fire(value: Json): void;
}

/** Sala que existe só neste navegador. Com `key`, sobrevive a recarregar a página. */
export class LocalBackend implements Backend {
  private tree: Json = null;
  private watchers = new Set<Watcher>();
  private saving: ReturnType<typeof setTimeout> | null = null;

  constructor(
    private key: string | null = null,
    private clock: () => number = Date.now,
  ) {
    if (!key) return;
    try {
      this.tree = JSON.parse(localStorage.getItem(key) ?? "null");
    } catch {
      localStorage.removeItem(key);
    }
  }

  now() {
    return this.clock();
  }

  async patch(values: Patch) {
    const now = this.now();
    let next = this.tree;
    for (const [path, value] of Object.entries(values)) next = setIn(next, splitPath(path), value, now);
    if (next === this.tree) return true;
    this.tree = next;
    for (const w of [...this.watchers]) {
      const value = getIn(next, w.path);
      if (value !== w.last && this.watchers.has(w)) {
        w.last = value;
        w.fire(value);
      }
    }
    this.save();
    return true;
  }

  async claim(path: string, value: Json) {
    if (getIn(this.tree, splitPath(path)) !== null) return false;
    return this.patch({ [path]: value });
  }

  async change(path: string, next: (current: Json) => Json) {
    return this.patch({ [path]: next(getIn(this.tree, splitPath(path))) });
  }

  watch(path: string, cb: (value: Json) => void) {
    const parts = splitPath(path);
    const w: Watcher = { path: parts, last: getIn(this.tree, parts), fire: cb };
    this.watchers.add(w);
    cb(w.last);
    return () => void this.watchers.delete(w);
  }

  watchChildren(path: string, { set, remove }: ChildWatcher) {
    let seen: Tree = {};
    return this.watch(path, (value) => {
      const next = (typeof value === "object" && value !== null ? value : {}) as Tree;
      for (const k of Object.keys(seen)) if (!(k in next)) remove(k);
      for (const k of Object.keys(next).sort()) if (next[k] !== seen[k]) set(k, next[k]);
      seen = next;
    });
  }

  private save() {
    if (!this.key || this.saving) return;
    this.saving = setTimeout(() => this.flush(), 250);
  }

  private flush() {
    if (this.saving) clearTimeout(this.saving);
    this.saving = null;
    if (!this.key) return;
    try {
      localStorage.setItem(this.key, JSON.stringify(this.tree));
    } catch {
      // Armazenamento cheio ou bloqueado: a sala segue só na memória.
    }
  }

  close() {
    this.flush();
    this.watchers.clear();
  }
}
