import { tr } from "@/lib/i18n";
import { NOTES } from "@/programs/notes";
import { messageAt } from "./errors";
import { placeAt } from "./places";

export interface Program {
  id: string;
  name: () => string;
  icon: string;
  size: { w: number; h: number };
  min?: { w: number; h: number };
  /** Tamanho fixo: o botão de maximizar aparece apagado. */
  fixed?: boolean;
  /** Caixa de diálogo: só "?" e fechar, sem ícone no título. */
  dialog?: boolean;
  /** Só uma janela por vez. */
  single?: boolean;
  /** Título e ícone que dependem do que está aberto dentro. */
  title?: (v: number[]) => string;
  iconFor?: (v: number[]) => string;
}

const def = (p: Program): Program => p;

/** Todos os programas são de todos: quem abre, abre para a sala inteira. */
export const PROGRAMS = {
  computer: def({ id: "computer", name: () => tr("Windows Explorer", "Windows Explorer"), icon: "computer", size: { w: 700, h: 480 }, min: { w: 320, h: 240 }, title: (v) => placeAt(v[0]).name(), iconFor: (v) => placeAt(v[0]).icon }),
  notepad: def({ id: "notepad", name: () => tr("Bloco de notas", "Notepad"), icon: "notepad", size: { w: 520, h: 380 }, min: { w: 240, h: 160 }, title: (v) => `${v.length ? (NOTES[v[0]] ?? NOTES[0]).file() : tr("Sem título", "Untitled")} - ${tr("Bloco de notas", "Notepad")}` }),
  paint: def({ id: "paint", name: () => "Paint", icon: "paint", size: { w: 728, h: 556 }, min: { w: 340, h: 380 }, title: () => `${tr("sem título", "untitled")} - Paint` }),
  calc: def({ id: "calc", name: () => tr("Calculadora", "Calculator"), icon: "calc", size: { w: 260, h: 260 }, fixed: true }),
  mines: def({ id: "mines", name: () => tr("Campo minado", "Minesweeper"), icon: "mines", size: { w: 170, h: 259 }, fixed: true }),
  browser: def({ id: "browser", name: () => "Internet Explorer", icon: "ie", size: { w: 800, h: 560 }, min: { w: 360, h: 280 }, title: () => "Microsoft Internet Explorer" }),
  messenger: def({ id: "messenger", name: () => "Windows Messenger", icon: "messenger", size: { w: 400, h: 460 }, min: { w: 300, h: 320 }, single: true }),
  player: def({ id: "player", name: () => "Windows Media Player", icon: "player", size: { w: 520, h: 400 }, min: { w: 360, h: 320 }, single: true }),
  display: def({ id: "display", name: () => tr("Propriedades de Vídeo", "Display Properties"), icon: "display", size: { w: 404, h: 455 }, fixed: true, dialog: true, single: true }),
  tasks: def({ id: "tasks", name: () => tr("Gerenciador de tarefas do Windows", "Windows Task Manager"), icon: "tasks", size: { w: 404, h: 455 }, min: { w: 320, h: 300 }, single: true }),
  cmd: def({ id: "cmd", name: () => tr("Prompt de comando", "Command Prompt"), icon: "cmd", size: { w: 660, h: 338 }, min: { w: 320, h: 180 } }),
  run: def({ id: "run", name: () => tr("Executar", "Run"), icon: "run", size: { w: 347, h: 186 }, fixed: true, dialog: true, single: true }),
  restore: def({ id: "restore", name: () => tr("Restauração do sistema", "System Restore"), icon: "restore", size: { w: 460, h: 320 }, fixed: true, single: true }),
  about: def({ id: "about", name: () => tr("Sobre o Windows", "About Windows"), icon: "info", size: { w: 419, h: 354 }, fixed: true, dialog: true, single: true }),
  error: def({ id: "error", name: () => tr("Erro", "Error"), icon: "error", size: { w: 400, h: 148 }, fixed: true, dialog: true, title: (v) => messageAt(v[0]).title(), iconFor: (v) => messageAt(v[0]).icon }),
} satisfies Record<string, Program>;

export type ProgramId = keyof typeof PROGRAMS;
export const isProgram = (id: unknown): id is ProgramId => typeof id === "string" && Object.hasOwn(PROGRAMS, id);

/** Ícones da área de trabalho. Os de baixo são atalhos, com a setinha. `keep`: não vão para a lixeira. */
export interface DesktopIcon {
  id: string;
  name: () => string;
  icon: string;
  p: ProgramId;
  v?: string;
  shortcut?: boolean;
  keep?: boolean;
}

export const DESKTOP_ICONS: DesktopIcon[] = [
  { id: "docs", name: () => tr("Meus documentos", "My Documents"), icon: "documents", p: "computer", v: "2", keep: true },
  { id: "computer", name: () => tr("Meu computador", "My Computer"), icon: "computer", p: "computer", v: "0", keep: true },
  { id: "network", name: () => tr("Meus locais de rede", "My Network Places"), icon: "network", p: "computer", v: "7", keep: true },
  { id: "browser", name: () => "Internet Explorer", icon: "ie", p: "browser" },
  { id: "paint", name: () => "Paint", icon: "paint", p: "paint", shortcut: true },
  { id: "mines", name: () => tr("Campo minado", "Minesweeper"), icon: "mines", p: "mines", shortcut: true },
  { id: "calc", name: () => tr("Calculadora", "Calculator"), icon: "calc", p: "calc", shortcut: true },
  { id: "notepad", name: () => tr("Bloco de notas", "Notepad"), icon: "notepad", p: "notepad", shortcut: true },
  { id: "messenger", name: () => "Windows Messenger", icon: "messenger", p: "messenger", shortcut: true },
  { id: "player", name: () => "Windows Media Player", icon: "player", p: "player", shortcut: true },
  { id: "bin", name: () => tr("Lixeira", "Recycle Bin"), icon: "bin", p: "computer", v: "6", keep: true },
];
