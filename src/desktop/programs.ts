import { tr } from "@/lib/i18n";

/**
 * Quem divide a janela:
 * - "always": todo mundo da sala vê e mexe;
 * - "friends": dividida em sala de amigos, só sua na praça (tem texto ou desenho livre);
 * - "never": é sempre só sua.
 */
export type Sharing = "always" | "friends" | "never";

export interface Program {
  id: string;
  name: () => string;
  icon: string;
  size: { w: number; h: number };
  min?: { w: number; h: number };
  fixed?: boolean;
  sharing: Sharing;
  /** Só uma janela por vez. */
  single?: boolean;
}

const def = (p: Program) => p;

export const PROGRAMS = {
  computer: def({ id: "computer", name: () => tr("Meu Computador", "My Computer"), icon: "computer", size: { w: 620, h: 430 }, min: { w: 320, h: 240 }, sharing: "never", single: true }),
  notepad: def({ id: "notepad", name: () => tr("Bloco de Notas", "Notepad"), icon: "notepad", size: { w: 520, h: 380 }, min: { w: 240, h: 160 }, sharing: "friends" }),
  paint: def({ id: "paint", name: () => "Paint", icon: "paint", size: { w: 700, h: 520 }, min: { w: 340, h: 320 }, sharing: "friends" }),
  calc: def({ id: "calc", name: () => tr("Calculadora", "Calculator"), icon: "calc", size: { w: 252, h: 278 }, fixed: true, sharing: "always" }),
  mines: def({ id: "mines", name: () => tr("Campo Minado", "Minesweeper"), icon: "mines", size: { w: 198, h: 286 }, fixed: true, sharing: "always" }),
  browser: def({ id: "browser", name: () => tr("Internet de 2002", "Internet of 2002"), icon: "browser", size: { w: 820, h: 560 }, min: { w: 360, h: 280 }, sharing: "friends" }),
  messenger: def({ id: "messenger", name: () => tr("Mensageiro", "Messenger"), icon: "messenger", size: { w: 400, h: 470 }, min: { w: 300, h: 320 }, sharing: "never", single: true }),
  player: def({ id: "player", name: () => tr("Tocador", "Music Player"), icon: "player", size: { w: 330, h: 330 }, fixed: true, sharing: "never", single: true }),
  display: def({ id: "display", name: () => tr("Propriedades de Vídeo", "Display Properties"), icon: "display", size: { w: 410, h: 460 }, fixed: true, sharing: "never", single: true }),
  tasks: def({ id: "tasks", name: () => tr("Gerenciador de Tarefas", "Task Manager"), icon: "tasks", size: { w: 400, h: 420 }, min: { w: 320, h: 260 }, sharing: "never", single: true }),
  cmd: def({ id: "cmd", name: () => tr("Prompt de Comando", "Command Prompt"), icon: "cmd", size: { w: 620, h: 340 }, min: { w: 320, h: 180 }, sharing: "never" }),
  run: def({ id: "run", name: () => tr("Executar", "Run"), icon: "run", size: { w: 360, h: 172 }, fixed: true, sharing: "never", single: true }),
  bin: def({ id: "bin", name: () => tr("Lixeira", "Recycle Bin"), icon: "bin", size: { w: 520, h: 340 }, min: { w: 300, h: 220 }, sharing: "never", single: true }),
  restore: def({ id: "restore", name: () => tr("Restaurar o Sistema", "System Restore"), icon: "restore", size: { w: 430, h: 300 }, fixed: true, sharing: "never", single: true }),
  about: def({ id: "about", name: () => tr("Sobre o XP Online", "About XP Online"), icon: "help", size: { w: 420, h: 380 }, fixed: true, sharing: "never", single: true }),
} satisfies Record<string, Program>;

export type ProgramId = keyof typeof PROGRAMS;
export const isProgram = (id: unknown): id is ProgramId => typeof id === "string" && Object.hasOwn(PROGRAMS, id);

export const DESKTOP_ICONS: ProgramId[] = ["computer", "messenger", "browser", "paint", "notepad", "mines", "calc", "player", "bin"];
