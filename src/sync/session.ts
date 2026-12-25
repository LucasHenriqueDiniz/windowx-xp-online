import { FIRST_WALL, isWall } from "@/art/Wallpaper";
import { DESKTOP_ICONS, PROGRAMS, type Program, type ProgramId } from "@/desktop/programs";
import { arrange, closePatch, editPatch, freeSlot, isMax, isMin, openPatch, placeWindow, readWins, topWindow, type Area, type Win } from "@/desktop/windows";
import { tr } from "@/lib/i18n";
import { Signal } from "@/lib/signal";
import { play } from "@/lib/sounds";
import type { Backend, Link, Patch } from "./backend";
import { nextChatIndex, readChat, type Message } from "./chat";
import { displayName, readPerson, type Person, type Profile } from "./people";
import { NOW, type Json, type Tree } from "./tree";
import { LIFE, readWorld, REST, shouldRestart, type Cause, type World } from "./world";

export type RoomKind = "plaza" | "friends" | "solo";

export interface Balloon {
  id: number;
  title: string;
  body: string;
  icon: string;
}

export interface IconState {
  c: number;
  r: number;
  /** 1 na lixeira, 2 a lixeira foi esvaziada. */
  x?: 1 | 2;
}

export interface Crash {
  at: number;
  k: Cause;
  who: string;
}

const HEARTBEAT = 20_000;
const GONE_AFTER = 100_000;
const FORGOTTEN_WINDOW = 20 * 60_000;
const NUDGE_REST = 8_000;
const REJOIN_REST = 5_000;
/** As regras aceitam uma janela nova por pessoa a cada 300 ms. */
const OPEN_REST = 350;

/** Quanto mais gente, mais espaçada a seta de cada um: o gasto cresce com o quadrado de pessoas. */
export const cursorEvery = (people: number) => Math.min(400, Math.max(80, people * 22));

const chosen = (kind: RoomKind, me: Profile) => (kind === "plaza" || !me.name.trim() ? String(me.number) : me.name.trim().slice(0, 20).replace(/[\ud800-\udbff]$/, ""));

/** Tudo que acontece enquanto a pessoa está dentro de um computador. */
export class Session {
  readonly link = new Signal<Link>("connecting");
  readonly wins = new Signal<Win[]>([]);
  readonly blurredAt = new Signal(0);
  readonly wall = new Signal(FIRST_WALL);
  readonly icons = new Signal<Record<string, IconState>>({});
  readonly people = new Signal<Person[]>([]);
  readonly chat = new Signal<Message[]>([]);
  readonly balloon = new Signal<Balloon | null>(null);
  readonly shake = new Signal(0);
  readonly world = new Signal<World | null>(null);
  /** O computador caiu ou foi desligado, para todos. */
  readonly crash = new Signal<Crash | null>(null);
  /** Cada mexida de mouse dos outros passa por aqui, sem redesenhar a tela inteira. */
  readonly moved = new Set<(p: Person) => void>();
  /** Traço que alguém ainda está fazendo no Paint. `null`: terminou. */
  readonly inking = new Set<(uid: string, raw: string | null) => void>();

  /** Tamanho da área de trabalho nesta tela. */
  readonly area = new Signal<Area>({ w: 1024, h: 700 });
  name: string;
  private everyone = new Map<string, Person>();
  private stops: (() => void)[] = [];
  private cursor = { x: 0, y: 0, o: "d", d: false };
  private cursorSent = 0;
  private cursorTimer: ReturnType<typeof setTimeout> | null = null;
  private joinedAt = 0;
  private openedAt = 0;
  private waiting = 0;
  private lastNudge = 0;
  private restarting = false;
  private tidied = false;
  private readonly startedAt: number;

  constructor(
    readonly kind: RoomKind,
    readonly roomId: string,
    readonly uid: string,
    readonly profile: Profile,
    readonly shared: Backend,
    private readonly removeOnLeave?: (path: string) => Promise<void>,
  ) {
    this.name = chosen(kind, profile);
    this.startedAt = shared.now();
    this.stops.push(
      shared.watch("win", (raw) => {
        this.wins.set(readWins(raw).sort((a, b) => a.t - b.t));
        this.tidy();
      }),
      shared.watch("desk/wall", (v) => this.wall.set(isWall(v) ? v : FIRST_WALL)),
      shared.watch("icons", (raw) => this.icons.set(readIcons(raw))),
      this.link.subscribe((link) => this.onLink(link)),
    );
    if (kind === "solo") {
      this.link.set("offline");
      return;
    }
    this.stops.push(
      shared.watch("chat", (raw) => this.onChat(readChat(raw))),
      shared.watchChildren("people", { set: (uid, raw) => this.onPerson(uid, raw), remove: (uid) => this.onLeave(uid) }),
      shared.watchChildren("ink", {
        set: (uid, raw) => uid !== this.uid && this.inking.forEach((f) => f(uid, typeof raw === "string" ? raw : null)),
        remove: (uid) => uid !== this.uid && this.inking.forEach((f) => f(uid, null)),
      }),
    );
    const beat = setInterval(() => this.heartbeat(), HEARTBEAT);
    const wake = () => document.visibilityState === "visible" && this.heartbeat();
    document.addEventListener("visibilitychange", wake);
    this.stops.push(() => clearInterval(beat), () => document.removeEventListener("visibilitychange", wake));
    if (kind === "plaza") {
      const clock = setInterval(() => this.watchClock(), 1000);
      this.stops.push(shared.watch("world", (raw) => this.onWorld(readWorld(raw))), () => clearInterval(clock));
    }
  }

  // ---- janelas ----

  /** Em sala de amigos, janela em que ninguém mexe há 20 minutos some. No Windows de todos, é o reinício que limpa. */
  private tidy() {
    if (this.tidied || this.kind !== "friends") return;
    this.tidied = true;
    const old = this.wins.get().filter((w) => this.shared.now() - w.at > FORGOTTEN_WINDOW * 9);
    if (old.length) void this.shared.patch(Object.assign({}, ...old.map((w) => closePatch(w.id))));
  }

  private find(id: string) {
    return this.wins.get().find((w) => w.id === id);
  }

  /** `v` diz o que abrir dentro: a pasta do Explorer, a mensagem de erro. */
  open(p: ProgramId, v = "") {
    this.place(p, v, 4);
  }

  private place(p: ProgramId, v: string, tries: number) {
    // De novo a cada tentativa: outra pessoa pode ter aberto o mesmo programa enquanto esta esperava.
    const already = (PROGRAMS[p] as Program).single && this.wins.get().find((w) => w.p === p);
    if (already) {
      if (v && v !== already.v) this.edit(already.id, { v });
      return this.focus(already.id);
    }
    // Quem clica rápido demais espera a vez, em vez de ouvir um não.
    const wait = this.openedAt + OPEN_REST - Date.now();
    if (this.kind !== "solo" && wait > 0) {
      if (this.waiting >= 3) return;
      this.waiting++;
      setTimeout(() => { this.waiting--; this.place(p, v, tries); }, wait);
      return;
    }
    this.openedAt = Date.now();
    const slot = freeSlot(this.wins.get());
    if (!slot) {
      play("error");
      return this.tell(tr("Memória virtual insuficiente", "Virtual memory low"), tr("Já há 16 janelas abertas. Feche alguma para abrir outra.", "There are 16 windows open already. Close one to open another."), "warning");
    }
    const patch = openPatch(slot, p, this.uid, placeWindow(p, this.wins.get().length, this.area.get()), this.shared.now(), v);
    if (this.kind !== "solo") patch[`people/${this.uid}/w`] = NOW;
    void this.shared.patch(patch).then((ok) => {
      if (ok) return;
      // Alguém abriu uma janela neste lugar no mesmo instante: tenta o próximo.
      if (tries > 1) this.place(p, v, tries - 1);
      else this.refused();
    });
  }

  private refused() {
    this.tell(tr("Acesso negado", "Access denied"), tr("O computador recusou a mudança. Tente de novo.", "The computer refused the change. Try again."), "warning");
  }

  close(id: string) {
    if (this.find(id)) void this.shared.patch(closePatch(id));
  }

  edit(id: string, change: Parameters<typeof editPatch>[2]) {
    if (this.find(id)) void this.shared.patch(editPatch(id, this.uid, change));
  }

  /** Quem está jogando ou calculando também está usando a janela. */
  touch(id: string) {
    const win = this.find(id);
    if (win && this.shared.now() - win.at > 60_000) this.edit(id, {});
  }

  focus(id: string) {
    this.blurredAt.set(0);
    const win = this.find(id);
    if (!win) return;
    if (isMin(win)) this.edit(id, { z: NOW, s: win.s === "mx" ? "x" : "n" });
    else if (topWindow(this.wins.get())?.id !== id) this.edit(id, { z: NOW });
  }

  minimize(id: string) {
    const win = this.find(id);
    if (win && !isMin(win)) this.edit(id, { s: isMax(win) ? "mx" : "m" });
  }

  toggleMax(id: string) {
    const win = this.find(id);
    if (win && !(PROGRAMS[win.p] as Program).fixed) this.edit(id, { s: isMax(win) ? "n" : "x", z: NOW });
  }

  minimizeAll() {
    const all = this.wins.get();
    const open = all.filter((w) => !isMin(w));
    const patch: Patch = {};
    for (const w of open.length ? open : all) Object.assign(patch, editPatch(w.id, this.uid, { s: open.length ? (isMax(w) ? "mx" : "m") : w.s === "mx" ? "x" : "n" }));
    if (all.length) void this.shared.patch(patch);
  }

  arrangeAll(mode: "tile" | "cascade") {
    const patch: Patch = {};
    for (const { win, box } of arrange(this.wins.get(), this.area.get(), mode)) Object.assign(patch, editPatch(win.id, this.uid, { ...box, s: "n" }));
    void this.shared.patch(patch);
  }

  // ---- área de trabalho ----

  setWall(wall: string) {
    void this.shared.patch({ desk: { wall, by: this.uid, at: NOW } }).then((ok) => { if (!ok) this.refused(); });
  }

  moveIcon(id: string, c: number, r: number) {
    void this.shared.patch({ [`icons/${id}`]: { c, r } });
  }

  /** Joga o ícone na lixeira, para todos. */
  trashIcon(id: string, at: { c: number; r: number }) {
    if (DESKTOP_ICONS.find((i) => i.id === id)?.keep) {
      play("error");
      return this.tell(tr("Não é possível excluir", "Cannot delete"), tr("Este item faz parte do Windows.", "This item is part of Windows."), "warning");
    }
    void this.shared.patch({ [`icons/${id}`]: { c: at.c, r: at.r, x: 1 } });
    play("trash");
  }

  restoreIcon(id: string) {
    const at = this.icons.get()[id];
    if (at) this.moveIcon(id, at.c, at.r);
  }

  emptyBin() {
    const patch: Patch = {};
    for (const [id, i] of Object.entries(this.icons.get())) if (i.x === 1) patch[`icons/${id}`] = { c: i.c, r: i.r, x: 2 };
    if (!Object.keys(patch).length) return;
    void this.shared.patch(patch);
    play("trash");
  }

  resetIcons() {
    // Alinha, mas não traz de volta o que foi para a lixeira.
    void this.shared.patch(Object.fromEntries(Object.entries(this.icons.get()).filter(([, i]) => !i.x).map(([id]) => [`icons/${id}`, null])));
  }

  // ---- reinício ----

  private onWorld(world: World | null) {
    const before = this.world.get();
    this.world.set(world);
    const now = this.shared.now();
    // Quem chega num computador parado há muito tempo arruma tudo antes de mostrar, sem tela azul.
    if (!world || (!before && now - world.at > LIFE + 30_000)) return void this.restart(0);
    if (!before || world.at <= this.startedAt + 2000 || world.at - before.at < 10_000) return;
    this.crash.set({ at: world.at, k: world.k, who: this.nameOf(world.by) });
  }

  private watchClock() {
    const world = this.world.get();
    if (!world || this.link.get() !== "online" || document.visibilityState !== "visible") return;
    const rank = this.people.get().map((p) => p.uid).sort().indexOf(this.uid);
    if (shouldRestart(world, this.shared.now(), rank)) void this.restart(0);
  }

  /** Quanto falta para o computador aceitar ser desligado de novo. */
  restIn() {
    const world = this.world.get();
    return world ? Math.max(0, world.at + REST - this.shared.now()) : 0;
  }

  /** Reinicia o computador de todos: fecha tudo e devolve ícones e papel de parede. */
  async restart(k: Cause) {
    if (this.restarting) return false;
    this.restarting = true;
    const patch: Patch = { icons: null, win: null, app: null, desk: null };
    if (this.kind === "plaza") Object.assign(patch, { ink: null, world: { at: NOW, k, by: this.uid } });
    if (this.kind === "friends") {
      delete patch.win; delete patch.app; delete patch.desk;
      for (const w of this.wins.get()) Object.assign(patch, closePatch(w.id));
      patch.desk = { wall: FIRST_WALL, by: this.uid, at: NOW };
    }
    const ok = await this.shared.patch(patch);
    this.restarting = false;
    return ok;
  }

  // ---- gente ----

  nameOf(uid: string) {
    const p = this.everyone.get(uid);
    return p ? displayName(p.n, p.a) : tr("Alguém", "Someone");
  }

  private me(): Tree {
    const { x, y, o, d } = this.cursor;
    return { n: this.name, a: this.profile.avatar, c: this.profile.number % 10, x, y, o, d, at: NOW };
  }

  private async join() {
    this.joinedAt = Date.now();
    await this.removeOnLeave?.(`people/${this.uid}`);
    await this.removeOnLeave?.(`ink/${this.uid}`);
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
    const wait = Math.max(0, cursorEvery(this.everyone.size) - (performance.now() - this.cursorSent));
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

  /** Mostra aos outros o traço que ainda está saindo. `null` quando termina. */
  ink(raw: string | null) {
    if (this.kind !== "solo" && this.everyone.size > 1) void this.shared.patch({ [`ink/${this.uid}`]: raw });
  }

  private onPerson(uid: string, raw: Json) {
    const p = readPerson(uid, raw);
    if (!p) return;
    const before = this.everyone.get(uid);
    this.everyone.set(uid, p);
    if (!before || before.n !== p.n || before.a !== p.a || before.c !== p.c) this.publishPeople();
    if (!before && uid !== this.uid && this.shared.now() - this.startedAt > 4000) {
      play("join");
      this.tell(displayName(p.n, p.a), tr("se conectou a este computador.", "has connected to this computer."), "users");
    }
    if (uid !== this.uid) this.moved.forEach((f) => f(p));
  }

  private onLeave(uid: string) {
    if (this.everyone.delete(uid)) {
      this.publishPeople();
      if (uid !== this.uid) play("leave");
    }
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

  /** Troca retrato e nome sem sair do computador. O nome escrito só vale em sala de amigos. */
  setProfile(avatar: number, name: string) {
    Object.assign(this.profile, { avatar, name });
    this.name = chosen(this.kind, this.profile);
    const at = `people/${this.uid}`;
    if (this.kind !== "solo") void this.shared.patch({ [`${at}/a`]: avatar, [`${at}/n`]: this.name, [`${at}/at`]: NOW });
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
      if (this.wasOnline) this.tell(tr("Conexão local", "Local Area Connection"), tr("Conectado de novo. O que você fez nesse meio-tempo já foi para os outros.", "Connected again. What you did meanwhile has reached the others."), "connection");
      this.wasOnline = true;
    } else if (link === "offline" && this.wasOnline) {
      this.tell(tr("Um cabo de rede não está conectado", "A network cable is unplugged"), tr("Pode continuar mexendo. Estou tentando voltar.", "Keep going. Trying to reconnect."), "connection");
    }
  }

  leave() {
    // Para de ouvir antes de sair, senão a própria saída me põe de volta.
    this.stops.forEach((s) => s());
    if (this.cursorTimer) clearTimeout(this.cursorTimer);
    if (this.kind !== "solo") void this.shared.patch({ [`people/${this.uid}`]: null, [`ink/${this.uid}`]: null });
    this.moved.clear();
    this.inking.clear();
    this.shared.close();
  }
}

function readIcons(raw: Json) {
  const out: Record<string, IconState> = {};
  if (typeof raw !== "object" || raw === null) return out;
  for (const [id, v] of Object.entries(raw)) {
    if (typeof v !== "object" || !v || typeof v.c !== "number" || typeof v.r !== "number") continue;
    out[id] = { c: Math.trunc(v.c), r: Math.trunc(v.r), ...(v.x === 1 || v.x === 2 ? { x: v.x } : {}) };
  }
  return out;
}
