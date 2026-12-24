import type { Patch } from "@/sync/backend";
import { NOW, type Json } from "@/sync/tree";
import { isProgram, PROGRAMS, type Program, type ProgramId } from "./programs";

/** "n" normal, "x" maximizada, "m" minimizada, "mx" minimizada que volta maximizada. */
export type WinState = "n" | "x" | "m" | "mx";

export interface Win {
  /** O lugar dela na sala, de "w0" a "w15". */
  id: string;
  p: ProgramId;
  /** O que está aberto dentro, em números: pasta do Explorer, site, texto. Nunca texto livre. */
  v: string;
  x: number;
  y: number;
  w: number;
  h: number;
  s: WinState;
  z: number;
  t: number;
  by: string;
  at: number;
}

export const SLOTS = Array.from({ length: 16 }, (_, i) => `w${i}`);
export const isMin = (w: Win) => w.s === "m" || w.s === "mx";
export const isMax = (w: Win) => w.s === "x";

const STATE = /^[0-9,]{0,60}$/;
export const numbers = (v: string) => (v ? v.split(",").map(Number) : []);
export const titleOf = (w: Pick<Win, "p" | "v">) => (PROGRAMS[w.p] as Program).title?.(numbers(w.v)) ?? PROGRAMS[w.p].name();
export const iconOf = (w: Pick<Win, "p" | "v">) => (PROGRAMS[w.p] as Program).iconFor?.(numbers(w.v)) ?? PROGRAMS[w.p].icon;

const num = (v: unknown, lo: number, hi: number) =>
  typeof v === "number" && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : null;

/** Lê as janelas que vieram do banco e joga fora o que não fizer sentido. */
export function readWins(raw: Json): Win[] {
  if (typeof raw !== "object" || raw === null) return [];
  const out: Win[] = [];
  for (const slot of SLOTS) {
    const v = raw[slot];
    if (typeof v !== "object" || v === null || !isProgram(v.p)) continue;
    const x = num(v.x, -4000, 8000), y = num(v.y, -100, 8000), w = num(v.w, 100, 4000), h = num(v.h, 80, 4000);
    if (x === null || y === null || w === null || h === null) continue;
    out.push({
      id: slot, p: v.p, x, y, w, h, v: typeof v.v === "string" && STATE.test(v.v) ? v.v : "",
      s: v.s === "x" || v.s === "m" || v.s === "mx" ? v.s : "n",
      z: num(v.z, 0, Infinity) ?? 0, t: num(v.t, 0, Infinity) ?? 0,
      by: typeof v.by === "string" ? v.by : "", at: num(v.at, 0, Infinity) ?? 0,
    });
  }
  return out;
}

export const freeSlot = (wins: Win[]) => SLOTS.find((s) => !wins.some((w) => w.id === s)) ?? null;

export interface Area {
  w: number;
  h: number;
}

/** Cascata: cada janela nova abre um pouco abaixo da outra, sempre dentro da tela. */
export function placeWindow(p: ProgramId, count: number, area: Area) {
  const size = PROGRAMS[p].size;
  const w = Math.min(size.w, Math.max(200, area.w - 16));
  const h = Math.min(size.h, Math.max(120, area.h - 16));
  const step = (count % 8) * 26;
  return {
    x: Math.round(Math.max(4, Math.min((area.w - w) / 2.6 + step, area.w - w - 4))),
    y: Math.round(Math.max(4, Math.min((area.h - h) / 4 + step, area.h - h - 4))),
    w,
    h,
  };
}

/**
 * `born` identifica a janela enquanto ela existir. É um número daqui, e não o
 * carimbo do servidor, porque o carimbo muda de valor quando a resposta chega.
 */
export function openPatch(slot: string, p: ProgramId, uid: string, box: { x: number; y: number; w: number; h: number }, born: number, v = ""): Patch {
  return {
    [`win/${slot}`]: { p, ...box, s: "n", z: NOW, t: Math.floor(born), by: uid, at: NOW, ...(v && { v }) },
    [`app/${slot}`]: null,
  };
}

export const closePatch = (slot: string): Patch => ({ [`win/${slot}`]: null, [`app/${slot}`]: null });

export function editPatch(slot: string, uid: string, change: Partial<Record<"x" | "y" | "w" | "h" | "s" | "z" | "v", Json>>): Patch {
  const patch: Patch = { [`win/${slot}/by`]: uid, [`win/${slot}/at`]: NOW };
  for (const [k, v] of Object.entries(change)) patch[`win/${slot}/${k}`] = typeof v === "number" ? Math.round(v) : (v ?? null);
  return patch;
}

/** Garante que a barra de título continue ao alcance em telas menores que a de quem moveu. */
export function fitInArea(w: Pick<Win, "x" | "y" | "w" | "h">, area: Area) {
  const width = Math.min(w.w, area.w);
  const height = Math.min(w.h, area.h);
  return {
    x: Math.min(Math.max(w.x, 80 - width), area.w - 80),
    y: Math.min(Math.max(w.y, 0), Math.max(0, area.h - 28)),
    w: width,
    h: height,
  };
}

export function resizeBox(box: { x: number; y: number; w: number; h: number }, dir: string, dx: number, dy: number, min: { w: number; h: number }) {
  const out = { ...box };
  if (dir.includes("e")) out.w = Math.max(min.w, box.w + dx);
  if (dir.includes("s")) out.h = Math.max(min.h, box.h + dy);
  if (dir.includes("w")) {
    out.w = Math.max(min.w, box.w - dx);
    out.x = box.x + box.w - out.w;
  }
  if (dir.includes("n")) {
    out.h = Math.max(min.h, box.h - dy);
    out.y = box.y + box.h - out.h;
  }
  return out;
}

export const topWindow = (wins: Win[]) => wins.reduce<Win | null>((top, w) => (!isMin(w) && (!top || w.z > top.z) ? w : top), null);

/** "Organizar lado a lado" e "Em cascata", do menu da barra de tarefas. */
export function arrange(wins: Win[], area: Area, mode: "tile" | "cascade") {
  const open = wins.filter((w) => !isMin(w));
  const cols = Math.ceil(Math.sqrt(open.length));
  const rows = Math.ceil(open.length / Math.max(1, cols));
  return open.map((win, i) => {
    const fixed = PROGRAMS[win.p].fixed;
    if (mode === "cascade") return { win, box: { x: 10 + i * 28, y: 6 + i * 28, w: win.w, h: win.h } };
    const w = Math.max(100, Math.floor(area.w / cols)), h = Math.max(80, Math.floor(area.h / rows));
    const box = { x: (i % cols) * w, y: Math.floor(i / cols) * h, w: fixed ? win.w : w, h: fixed ? win.h : h };
    return { win, box };
  });
}
