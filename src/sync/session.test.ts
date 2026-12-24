import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { openPatch } from "@/desktop/windows";
import type { Patch } from "./backend";
import { LocalBackend } from "./local";
import { Session } from "./session";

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

describe("presença na sala", () => {
  let room: Room;
  let session: Session;

  beforeEach(async () => {
    vi.useFakeTimers();
    vi.stubGlobal("document", { visibilityState: "visible", addEventListener() {}, removeEventListener() {} });
    room = new Room();
    session = new Session("plaza", "praca", "eu", { name: "", avatar: 0, number: 7 }, room, new LocalBackend());
    session.link.set("online");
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
    await settle();
    expect(session.wins.get().map((w) => [w.slot, w.p, w.by]).sort()).toEqual([["w0", "mines", "outra"], ["w1", "calc", "eu"]]);
  });

  it("não volta depois de sair", async () => {
    await vi.advanceTimersByTimeAsync(6000);
    const seen: unknown[] = [];
    room.watch("people", (v) => seen.push(v));
    session.leave();
    await settle();
    expect(seen.at(-1)).toBeNull();
  });
});
