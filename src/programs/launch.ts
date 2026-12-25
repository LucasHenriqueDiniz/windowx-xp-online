import { placeNumber } from "@/desktop/places";
import type { ProgramId } from "@/desktop/programs";

const place = (id: Parameters<typeof placeNumber>[0]): [ProgramId, string] => ["computer", String(placeNumber(id))];

/** Nomes que quem usou o XP digita de cabeça. */
const NAMES: Record<string, [ProgramId, string?]> = {
  calc: ["calc"], calculadora: ["calc"], notepad: ["notepad"], "bloco de notas": ["notepad"], mspaint: ["paint"], paint: ["paint"], pbrush: ["paint"],
  winmine: ["mines"], minesweeper: ["mines"], "campo minado": ["mines"], explorer: place("computer"), iexplore: ["browser"], internet: ["browser"],
  msnmsgr: ["messenger"], msn: ["messenger"], mensageiro: ["messenger"], wmplayer: ["player"], winamp: ["player"], taskmgr: ["tasks"], cmd: ["cmd"], command: ["cmd"],
  "desk.cpl": ["display"], control: place("control"), "ncpa.cpl": place("network"), winver: ["about"], run: ["run"], rstrui: ["restore"],
  "c:": place("disk"), "c:\\": place("disk"), "c:\\windows": place("windows"), system32: place("system32"), "c:\\windows\\system32": place("system32"), "a:": ["error", "0"],
};

export function programFor(typed: string): [ProgramId, string?] | "crash" | "shutdown" | null {
  const name = typed.trim().toLowerCase().replace(/\.exe$/, "");
  if (["crash", "bsod", "tela azul", "con/con", "con\\con", "c:\\con\\con"].includes(name)) return "crash";
  if (/^shutdown( [-/][srt]( \d+)?)*$/.test(name)) return "shutdown";
  return Object.hasOwn(NAMES, name) ? NAMES[name] : null;
}
