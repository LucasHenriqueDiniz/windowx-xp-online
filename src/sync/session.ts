import { tr } from "@/lib/i18n";
import { play } from "@/lib/sounds";
import { Signal } from "@/lib/signal";
import { PROGRAMS, type ProgramId } from "@/desktop/programs";
import { arrange, closePatch, editPatch, freeSlot, isMax, isMin, openPatch, placeWindow, readWins, topWindow, type Area, type Win } from "@/desktop/windows";
import type { Backend, Link, Patch } from "./backend";
import { nextChatIndex, readChat, type Message } from "./chat";
import { LocalBackend } from "./local";
import { displayName, readPerson, type Person, type Profile } from "./people";
import { NOW, type Json, type Tree } from "./tree";

export type RoomKind = "plaza" | "friends" | "solo";

export interface Balloon {
  id: number;
  title: string;
  body: string;
  icon: string;
}

export interface ClosedWindow {
  key: number;
  p: ProgramId;
  at: number;
  data: Json;
}

const HEARTBEAT = 20_000;
const GONE_AFTER = 100_000;
const CURSOR_EVERY = 90;
const FORGOTTEN_WINDOW = 20 * 60_000;
const NUDGE_REST = 8_000;
const REJOIN_REST = 5_000;

const chosen = (kind: RoomKind, me: Profile) => (kind === "plaza" || !me.name.trim() ? String(me.number) : me.name.trim().slice(0, 20).replace(/[\ud800-\udbff]$/, ""));

/** Tudo que acontece enquanto a pessoa está dentro de uma sala. */
export class Session {
  readonly link = new Signal<Link>("connecting");
  readonly wins = new Signal<Win[]>([]);
  readonly blurredAt = new Signal(0);
  readonly wall = new Signal("hill");
  readonly icons = new Signal<Record<string, { c: number; r: number }>>({});
  readonly people = new Signal<Person[]>([]);
  readonly chat = new Signal<Message[]>([]);
  readonly balloon = new Signal<Balloon | null>(null);
  readonly closed = new Signal<ClosedWindow[]>([]);
  readonly shake = new Signal(0);
  /** Cada mexida de mouse dos outros passa por aqui, sem redesenhar a tela inteira. */
  readonly moved = new Set<(p: Person) => void>();

  /** Tamanho da área de trabalho nesta tela. */
  readonly area = new Signal<Area>({ w: 1024, h: 700 });
  readonly name: string;
  private everyone = new Map<string, Person>();
  private stops: (() => void)[] = [];
  private cursor = { x: 0, y: 0, o: "d", d: false };
  private cursorSent = 0;
  private joinedAt = 0;
  private cursorTimer: ReturnType<typeof setTimeout> | null = null;
  private lastNudge = 0;
  private sharedWins: Win[] = [];
  private myWins: Win[] = [];
  private tidied = false;
  private closing = new Set<string>();
  private readonly startedAt: number;

  constructor(
    readonly kind: RoomKind,
    readonly roomId: string,
    readonly uid: string,
    readonly profile: Profile,
    readonly shared: Backend,
    readonly mine: LocalBackend,
    private readonly removeOnLeave?: () => Promise<void>,
  ) {
    this.name = chosen(kind, profile);
    this.startedAt = shared.now();
    this.stops.push(
      shared.watch("win", (raw) => {
        this.sharedWins = readWins(raw, false);
        this.mergeWins();
        this.tidy();
      }),
      mine.watch("win", (raw) => {
        this.myWins = readWins(raw, true);
        this.mergeWins();
      }),
      shared.watch("desk/wall", (v) => this.wall.set(typeof v === "string" ? v : "hill")),
      shared.watch("icons", (raw) => this.icons.set(readIcons(raw))),
      shared.watch("chat", (raw) => this.onChat(readChat(raw))),
      shared.watchChildren("people", {
        set: (uid, raw) => this.onPerson(uid, raw),
        remove: (uid) => this.onLeave(uid),
      }),
      this.link.subscribe((link) => this.onLink(link)),
    );
    if (kind === "solo") this.link.set("offline");
    else {
      const beat = setInterval(() => this.heartbeat(), HEARTBEAT);
      const wake = () => document.visibilityState === "visible" && this.heartbeat();
      document.addEventListener("visibilitychange", wake);
      this.stops.push(() => clearInterval(beat), () => document.removeEventListener("visibilitychange", wake));
    }
  }

  // ---- janelas ----

  private backendOf(id: string): [Backend, string] {
    return [id.startsWith("m:") ? this.mine : this.shared, id.slice(2)];
  }

  private mergeWins() {
    this.wins.set([...this.sharedWins, ...this.myWins].sort((a, b) => a.t - b.t));
  }

  /** Na praça, janela em que ninguém mexe há 20 minutos some. */
  private tidy() {
    if (this.tidied || this.kind !== "plaza") return;
    this.tidied = true;
    const old = this.sharedWins.filter((w) => this.shared.now() - w.at > FORGOTTEN_WINDOW);
    if (old.length) void this.shared.patch(Object.assign({}, ...old.map((w) => closePatch(w.slot))));
  }

  isShared(p: ProgramId) {
    const { sharing } = PROGRAMS[p];
    return this.kind !== "solo" && (sharing === "always" || (sharing === "friends" && this.kind === "friends"));
  }

  open(p: ProgramId, data?: Json): string | null {
    const wins = this.wins.get();
    const already = PROGRAMS[p].single && wins.find((w) => w.p === p);
    if (already) {
      this.focus(already.id);
      return already.id;
    }
    const id = this.place(p, data, 3);
    if (id) play("open");
    return id;
  }

  private place(p: ProgramId, data: Json | undefined, tries: number): string | null {
    const shared = this.isShared(p);
    const slot = freeSlot(shared ? this.sharedWins : this.myWins);
    if (!slot) {
      play("error");
      this.tell(tr("Muitas janelas abertas", "Too many windows"), tr("Já são 16. Feche alguma para abrir outra.", "There are 16 already. Close one to open another."), "warning");
      return null;
    }
    const backend = shared ? this.shared : this.mine;
    void backend.patch(openPatch(slot, p, this.uid, placeWindow(p, this.wins.get().length, this.area.get()), backend.now())).then((ok) => {
      if (ok) return data ? void backend.patch(dataPatch(slot, data)) : undefined;
      // Alguém abriu uma janela neste lugar no mesmo instante: tenta o próximo.
      if (tries > 1) this.place(p, data, tries - 1);
      else this.refused();
    });
    return `${shared ? "s" : "m"}:${slot}`;
  }

  private refused() {
    this.tell(tr("Não deu para fazer isso", "That did not work"), tr("A sala recusou a mudança. Tente de novo.", "The room refused the change. Try again."), "warning");
  }

  close(id: string) {
    const win = this.wins.get().find((w) => w.id === id);
    if (!win || this.closing.has(id)) return;
    this.closing.add(id);
    const [backend, slot] = this.backendOf(id);
    void readOnce(backend, `app/${slot}`).then((data) => {
      this.closing.delete(id);
      this.closed.set([{ key: Date.now() + Math.random(), p: win.p, at: Date.now(), data }, ...this.closed.get()].slice(0, 20));
      void backend.patch(closePatch(slot));
    });
    play("close");
  }

  edit(id: string, change: Parameters<typeof editPatch>[2]) {
    const [backend, slot] = this.backendOf(id);
    if (!this.wins.get().some((w) => w.id === id)) return;
    void backend.patch(editPatch(slot, this.uid, change));
  }

  /** Quem está jogando ou calculando também está usando a janela. */
  touch(id: string) {
    const win = this.wins.get().find((w) => w.id === id);
    if (win && !win.mine && this.shared.now() - win.at > 60_000) this.edit(id, {});
  }

  focus(id: string) {
    this.blurredAt.set(0);
    const win = this.wins.get().find((w) => w.id === id);
    if (!win) return;
    if (isMin(win)) this.edit(id, { z: NOW, s: win.s === "mx" ? "x" : "n" });
    else if (topWindow(this.wins.get())?.id !== id) this.edit(id, { z: NOW });
  }

  minimize(id: string) {
    const win = this.wins.get().find((w) => w.id === id);
    if (win && !isMin(win)) this.edit(id, { s: isMax(win) ? "mx" : "m" });
    play("minimize");
  }

  toggleMax(id: string) {
    const win = this.wins.get().find((w) => w.id === id);
    if (win && !PROGRAMS[win.p].fixed) this.edit(id, { s: isMax(win) ? "n" : "x", z: NOW });
  }

  minimizeAll() {
    const open = this.wins.get().filter((w) => !isMin(w));
    if (open.length) open.forEach((w) => this.edit(w.id, { s: isMax(w) ? "mx" : "m" }));
    else this.wins.get().forEach((w) => this.edit(w.id, { s: w.s === "mx" ? "x" : "n" }));
  }

  arrangeAll(mode: "tile" | "cascade") {
    for (const { win, box } of arrange(this.wins.get(), this.area.get(), mode)) this.edit(win.id, { ...box, s: "n" });
  }

  // ---- área de trabalho ----

  setWall(wall: string) {
    void this.shared.patch({ desk: { wall, by: this.uid, at: NOW } }).then((ok) => { if (!ok) this.refused(); });
  }

  moveIcon(id: string, c: number, r: number) {
    void this.shared.patch({ [`icons/${id}`]: { c, r } });
  }

  resetIcons() {
    void this.shared.patch({ icons: null });
  }

  /** "Restaurar o Sistema": fecha tudo e devolve os ícones e o papel de parede. */
  restoreAll() {
    const patch: Patch = { icons: null };
    for (const w of this.sharedWins) Object.assign(patch, closePatch(w.slot));
    void this.shared.patch(patch);
    for (const w of this.myWins) if (w.p !== "restore") void this.mine.patch(closePatch(w.slot));
    this.setWall("hill");
  }

  // ---- gente ----

  private me(): Tree {
    const { x, y, o, d } = this.cursor;
    return { n: this.name, a: this.profile.avatar, c: this.profile.number % 10, x, y, o, d, at: NOW };
  }

  private async join() {
    this.joinedAt = Date.now();
    await this.removeOnLeave?.();
    await this.shared.patch({ [`people/${this.uid}`]: { ...this.me(), m: NOW } });
  }

  private heartbeat() {
    if (this.link.get() !== "online") return;
    void this.shared.patch({ [`people/${this.uid}/at`]: NOW }).then((ok) => { if (!ok) void this.join(); });
    const now = this.shared.now();
    for (const p of this.everyone.values()) {
      if (p.uid !== this.uid && now - p.at > GONE_AFTER) void this.shared.patch({ [`people/${p.uid}`]: null });
    }
  }

  pointer(x: number, y: number, o: string, d: boolean) {
    if (this.kind === "solo") return;
    this.cursor = { x: Math.round(x), y: Math.round(y), o, d };
    if (this.cursorTimer || this.link.get() !== "online") return;
    const wait = Math.max(0, CURSOR_EVERY - (performance.now() - this.cursorSent));
    this.cursorTimer = setTimeout(() => {
      this.cursorTimer = null;
      this.cursorSent = performance.now();
      // Sozinho na sala não há para quem mandar.
      if (this.everyone.size < 2) return;
      const at = `people/${this.uid}`;
      const c = this.cursor;
      void this.shared.patch({ [`${at}/x`]: c.x, [`${at}/y`]: c.y, [`${at}/o`]: c.o, [`${at}/d`]: c.d, [`${at}/at`]: NOW });
    }, wait);
  }

  private onPerson(uid: string, raw: Json) {
    const p = readPerson(uid, raw);
    if (!p) return;
    const before = this.everyone.get(uid);
    this.everyone.set(uid, p);
    if (!before || before.n !== p.n || before.a !== p.a || before.c !== p.c) this.publishPeople();
    if (!before && uid !== this.uid && this.shared.now() - this.startedAt > 4000) {
      play("join");
      this.tell(displayName(p.n, p.a), tr("entrou na sala.", "joined the room."), "messenger");
    }
    if (uid !== this.uid) this.moved.forEach((f) => f(p));
  }

  private onLeave(uid: string) {
    if (this.everyone.delete(uid)) this.publishPeople();
    // A sala me tirou (computador dormiu, por exemplo), mas continuo aqui. Uma tentativa
    // recusada também passa por aqui, então há descanso: sem ele, isto giraria sem fim.
    if (uid === this.uid && this.link.get() === "online" && Date.now() - this.joinedAt > REJOIN_REST) void this.join();
  }

  private publishPeople() {
    this.people.set([...this.everyone.values()].sort((a, b) => (a.uid === this.uid ? -1 : b.uid === this.uid ? 1 : a.uid < b.uid ? -1 : 1)));
  }

  person(uid: string) {
    return this.everyone.get(uid) ?? null;
  }

  // ---- conversa ----

  async say(kind: "t" | "c" | "n", value?: string) {
    const message: Tree = { by: this.uid, n: this.name, a: this.profile.avatar, k: kind, at: NOW };
    if (value) message.v = value;
    const send = () => this.shared.patch({ [`chat/${nextChatIndex(this.chat.get())}`]: message, [`people/${this.uid}/m`]: NOW, [`people/${this.uid}/at`]: NOW });
    if (await send()) return true;
    // Outra pessoa falou no mesmo instante, ou falei rápido demais: mais uma chance.
    await new Promise((r) => setTimeout(r, 800));
    return send();
  }

  private onChat(messages: Message[]) {
    const seen = this.chat.get().at(-1)?.at ?? this.startedAt;
    this.chat.set(messages);
    for (const m of messages) {
      if (m.at <= Math.max(seen, this.startedAt)) continue;
      if (m.kind === "nudge") {
        const now = Date.now();
        if (now - this.lastNudge < NUDGE_REST) continue;
        this.lastNudge = now;
        play("nudge");
        this.shake.set(now);
        if (m.by !== this.uid) this.tell(displayName(m.n, m.a), tr("chamou a sua atenção!", "sent you a nudge!"), "messenger");
      } else if (m.by !== this.uid) {
        play("message");
        if (!this.wins.get().some((w) => w.p === "messenger" && !isMin(w))) this.tell(displayName(m.n, m.a), m.text, "messenger");
      }
    }
  }

  // ---- avisos e conexão ----

  tell(title: string, body: string, icon = "info") {
    this.balloon.set({ id: Date.now() + Math.random(), title, body, icon });
  }

  private wasOnline = false;
  private onLink(link: Link) {
    if (link === "online") {
      void this.join();
      if (this.wasOnline) this.tell(tr("Conexão de volta", "Back online"), tr("O que você fez nesse meio-tempo já foi para a sala.", "What you did meanwhile is now in the room."), "network");
      this.wasOnline = true;
    } else if (link === "offline" && this.wasOnline) {
      this.tell(tr("A conexão caiu", "Connection lost"), tr("Pode continuar mexendo. Estou tentando voltar.", "Keep going. Trying to reconnect."), "warning");
    }
  }

  leave() {
    // Para de ouvir antes de sair, senão a própria saída me põe de volta.
    this.stops.forEach((s) => s());
    if (this.cursorTimer) clearTimeout(this.cursorTimer);
    if (this.kind !== "solo") void this.shared.patch({ [`people/${this.uid}`]: null });
    this.moved.clear();
    this.mine.close();
    this.shared.close();
  }
}

function readIcons(raw: Json) {
  const out: Record<string, { c: number; r: number }> = {};
  if (typeof raw !== "object" || raw === null) return out;
  for (const [id, v] of Object.entries(raw)) {
    if (typeof v === "object" && v && typeof v.c === "number" && typeof v.r === "number") out[id] = { c: Math.trunc(v.c), r: Math.trunc(v.r) };
  }
  return out;
}

export function readOnce(backend: Backend, path: string): Promise<Json> {
  return new Promise((resolve) => {
    let stop: (() => void) | null = null;
    let done = false;
    const finish = (v: Json) => {
      if (done) return;
      done = true;
      resolve(v);
      queueMicrotask(() => stop?.());
    };
    stop = backend.watch(path, finish);
    setTimeout(() => finish(null), 1500);
  });
}

/** As regras liberam cada traço separado, então o desenho volta traço a traço. */
export function dataPatch(slot: string, data: Json): Patch {
  const patch: Patch = {};
  if (typeof data !== "object" || data === null) return patch;
  for (const [key, value] of Object.entries(data)) {
    if (key === "strokes" && typeof value === "object" && value !== null) {
      for (const [n, stroke] of Object.entries(value)) patch[`app/${slot}/strokes/${n}`] = stroke;
    } else patch[`app/${slot}/${key}`] = value;
  }
  return patch;
}
