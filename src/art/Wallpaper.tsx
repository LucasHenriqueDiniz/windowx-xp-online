import { memo } from "react";
import { tr } from "@/lib/i18n";
import { ORIGINAL, xp } from "./mode";
import { Wallpaper as Drawn } from "./own/Wallpaper";

type Wall = { id: string; name: () => string; own?: string };

/** Os nomes são os do XP em português. `own` é o desenho próprio que entra no lugar. */
const ALL: Wall[] = [
  { id: "bliss", name: () => tr("Alegria", "Bliss"), own: "hill" },
  { id: "ascent", name: () => tr("Ascensão", "Ascent") },
  { id: "autumn", name: () => tr("Outono", "Autumn"), own: "autumn" },
  { id: "azul", name: () => "Azul" },
  { id: "crystal", name: () => tr("Cristal", "Crystal") },
  { id: "follow", name: () => tr("Seguir", "Follow"), own: "reef" },
  { id: "friend", name: () => tr("Amigo", "Friend") },
  { id: "home", name: () => tr("Lar", "Home") },
  { id: "moonflower", name: () => tr("Flor da lua", "Moon flower") },
  { id: "peace", name: () => tr("Paz", "Peace") },
  { id: "power", name: () => tr("Força", "Power") },
  { id: "purpleflower", name: () => tr("Flor roxa", "Purple flower") },
  { id: "radiance", name: () => tr("Brilho", "Radiance") },
  { id: "redmoon", name: () => tr("Deserto da lua vermelha", "Red moon desert"), own: "dunes" },
  { id: "ripple", name: () => tr("Ondulação", "Ripple"), own: "blue" },
  { id: "stonehenge", name: () => "Stonehenge" },
  { id: "tulips", name: () => tr("Tulipas", "Tulips") },
  { id: "vortec", name: () => tr("Espaço Vortec", "Vortec space"), own: "city" },
  { id: "wind", name: () => tr("Vento", "Wind") },
  { id: "professional", name: () => "Windows XP" },
];

export const WALLS = ORIGINAL ? [{ id: "none", name: () => tr("(Nenhum)", "(None)") } as Wall, ...ALL] : ALL.filter((w) => w.own);
export const FIRST_WALL = "bliss";
export const isWall = (id: unknown): id is string => WALLS.some((w) => w.id === id);

export const Wallpaper = memo(function Wallpaper({ id }: { id: string }) {
  if (!ORIGINAL) return <Drawn id={ALL.find((w) => w.id === id)?.own ?? "hill"} />;
  if (id === "none") return null;
  return <img className="wall" src={xp(`wall/${id}.webp`)} alt="" draggable={false} />;
});
