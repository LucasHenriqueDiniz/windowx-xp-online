import { ORIGINAL, xp } from "./mode";
import { Icon as Drawn, Sprite as Drawings } from "./own/Sprite";

/** Nomes da arte original que o conjunto próprio desenha com outro nome. */
const DRAWN: Record<string, string> = {
  documents: "folder", pictures: "picture", music: "player", recent: "folder", ie: "browser", mail: "messenger", control: "display",
  appearance: "display", question: "help", alert: "error", floppy: "disk", folderopen: "folder", shared: "link", search: "help", printer: "disk",
  users: "messenger", programs: "folder", sysinfo: "info", sysfile: "tasks", textfile: "notepad", jpeg: "picture", installer: "cd",
  security: "warning", connection: "network", favorite: "folder", performance: "tasks", sound: "volume", fonts: "notepad", keyboard: "tasks", standby: "sleep",
};

export function Icon({ name, size = 32, className = "" }: { name: string; size?: number; className?: string }) {
  if (!ORIGINAL) return <Drawn name={DRAWN[name] ?? name} size={size} className={className} />;
  const from = size <= 18 ? 16 : size <= 36 ? 32 : 48;
  return <img className={`ico ${className}`} src={xp(`icon/${name}-${from}.png`)} width={size} height={size} alt="" draggable={false} />;
}

/** Figuras da interface que não são ícones: setas do Explorer, monitor, bandeira. */
export function Pic({ name, w, h, className = "" }: { name: string; w: number; h: number; className?: string }) {
  if (!ORIGINAL) return <Drawn name={name === "monitor" ? "display" : name === "logo" || name === "throbber" ? "logo" : name === "restart" ? "restart" : "folder"} size={Math.min(w, h)} className={className} />;
  return <img className={`ico ${className}`} src={xp(`ui/${name}.png`)} width={w} height={h} alt="" draggable={false} />;
}

export const Sprite = () => (ORIGINAL ? null : <Drawings />);
