import type { ProgramId } from "@/desktop/programs";

/** Nomes que quem usou o XP digita de cabeça. */
const NAMES: Record<string, ProgramId> = {
  calc: "calc", calculadora: "calc", notepad: "notepad", "bloco de notas": "notepad", mspaint: "paint", paint: "paint", pbrush: "paint",
  winmine: "mines", minesweeper: "mines", "campo minado": "mines", explorer: "computer", iexplore: "browser", internet: "browser",
  msnmsgr: "messenger", msn: "messenger", mensageiro: "messenger", wmplayer: "player", winamp: "player", taskmgr: "tasks", cmd: "cmd", command: "cmd",
  "desk.cpl": "display", control: "display", winver: "about", run: "run", rstrui: "restore",
};

export function programFor(typed: string): ProgramId | "crash" | "shutdown" | null {
  const name = typed.trim().toLowerCase().replace(/\.exe$/, "");
  if (["crash", "bsod", "tela azul", "con/con", "con\\con"].includes(name)) return "crash";
  if (name === "shutdown" || name === "shutdown -s") return "shutdown";
  return Object.hasOwn(NAMES, name) ? NAMES[name] : null;
}
