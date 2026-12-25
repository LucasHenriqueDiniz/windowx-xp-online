import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { openPatch } from "@/desktop/windows";
import type { Patch } from "./backend";
import { LocalBackend } from "./local";
import { Session } from "./session";
import { LIFE } from "./world";

/** Sala que mostra a mudança na hora e depois a desfaz, como o Firebase quando as regras recusam. */
class Room extends LocalBackend {
  refusing = false;
  tries = 0;

  async patch(values: Patch) {
    if (Object.keys(values).some((path) => path === "people/eu")) this.tries++;
    await super.patch(values);
    if (this.tries > 500) throw new Error("girando sem fim");
    if (!this.refusing) return true;
    await super.patch(Object.fromEntries(Object.keys(values).map((path) => [path, null])));
    return false;
  }
}

const settle = () => vi.advanceTimersByTimeAsync(50);

const enter = (room: LocalBackend, uid = "eu") => {
  const session = new Session("plaza", "praca", uid, { name: "", avatar: 0, number: 7 }, room);
  session.link.set("online");
  return session;
};

describe("presença na sala", () => {
  let room: Room;
  let session: Session;

  beforeEach(async () => {
    vi.useFakeTimers();
    vi.stubGlobal("document", { visibilityState: "visible", addEventListener() {}, removeEventListener() {} });
    room = new Room();
    session = enter(room);
    await settle();
  });
  afterEach(() => {
    session.leave();
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("volta sozinha quando a sala a tira", async () => {
    expect(session.people.get()).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(6000);
    await room.patch({ people: null });
    await settle();
    expect(session.people.get()).toHaveLength(1);
  });

  it("não insiste sem parar quando a sala recusa", async () => {
    await vi.advanceTimersByTimeAsync(6000);
    room.refusing = true;
    room.tries = 0;
    await room.patch({ people: null });
    await vi.advanceTimersByTimeAsync(60_000);
    expect(room.tries).toBeGreaterThan(0);
    expect(room.tries).toBeLessThan(10);
  });

  it("duas pessoas abrem o tocador juntas, e fica um só", async () => {
    const patch = room.patch.bind(room);
    let stolen = false;
    vi.spyOn(room, "patch").mockImplementation(async (values) => {
      if (stolen || !values["win/w0"]) return patch(values);
      stolen = true;
      await patch(openPatch("w0", "player", "outra", { x: 0, y: 0, w: 200, h: 200 }, 1));
      return false;
    });
    session.open("player");
    await vi.advanceTimersByTimeAsync(3000);
    expect(session.wins.get().map((w) => w.p)).toEqual(["player"]);
  });

  it("abre no lugar seguinte se outra pessoa pegou o primeiro no mesmo instante", async () => {
    const patch = room.patch.bind(room);
    let stolen = false;
    vi.spyOn(room, "patch").mockImplementation(async (values) => {
      if (stolen || !values["win/w0"]) return patch(values);
      stolen = true;
      await patch(openPatch("w0", "mines", "outra", { x: 0, y: 0, w: 200, h: 200 }, 1));
      return false;
    });
    session.open("calc");
    await vi.advanceTimersByTimeAsync(400);
    expect(session.wins.get().map((w) => [w.id, w.p, w.by]).sort()).toEqual([["w0", "mines", "outra"], ["w1", "calc", "eu"]]);
  });

  it("não volta depois de sair", async () => {
    await vi.advanceTimersByTimeAsync(6000);
    const seen: unknown[] = [];
    room.watch("people", (v) => seen.push(v));
    session.leave();
    await settle();
    expect(seen.at(-1)).toBeNull();
  });

  it("quem clica rápido demais espera a vez, e só três na fila", async () => {
    for (let i = 0; i < 9; i++) session.open("calc");
    await settle();
    expect(session.wins.get()).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(5000);
    expect(session.wins.get()).toHaveLength(4);
  });

  it("arruma sem susto o computador que ficou parado", async () => {
    session.open("calc");
    await settle();
    session.leave();
    await vi.advanceTimersByTimeAsync(LIFE * 3);
    session = enter(room);
    await settle();
    expect(session.wins.get()).toHaveLength(0);
    expect(session.crash.get()).toBeNull();
  });

  it("na hora marcada cai para todos, uma vez só, e volta limpo", async () => {
    const other = enter(room, "outra");
    session.open("calc");
    other.trashIcon("paint", { c: 0, r: 4 });
    await vi.advanceTimersByTimeAsync(LIFE - 60_000);
    expect(session.wins.get()).toHaveLength(1);
    expect(session.crash.get()).toBeNull();
    const before = session.world.get()!.at;
    await vi.advanceTimersByTimeAsync(70_000);
    expect(session.world.get()!.at).toBeGreaterThan(before);
    expect([session.crash.get()?.k, other.crash.get()?.k]).toEqual([0, 0]);
    expect(session.crash.get()?.at).toBe(session.world.get()!.at);
    expect(session.wins.get()).toHaveLength(0);
    expect(other.icons.get()).toEqual({});
    other.leave();
  });

  it("quem derruba leva a fama", async () => {
    const other = enter(room, "outra");
    await vi.advanceTimersByTimeAsync(20_000);
    expect(await other.restart(2)).toBe(true);
    await settle();
    expect(session.crash.get()).toMatchObject({ k: 2, who: other.nameOf("outra") });
    expect(session.restIn()).toBeGreaterThan(4 * 60_000);
    other.leave();
  });

  it("o que é do Windows não vai para a lixeira; o resto vai, volta e some de vez", async () => {
    session.trashIcon("computer", { c: 0, r: 1 });
    session.trashIcon("mines", { c: 0, r: 5 });
    await settle();
    expect(session.icons.get()).toEqual({ mines: { c: 0, r: 5, x: 1 } });
    session.restoreIcon("mines");
    expect(session.icons.get().mines).toEqual({ c: 0, r: 5 });
    session.trashIcon("mines", { c: 0, r: 5 });
    session.emptyBin();
    expect(session.icons.get().mines.x).toBe(2);
  });
});
