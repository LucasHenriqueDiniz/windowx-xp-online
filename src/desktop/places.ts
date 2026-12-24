import { tr } from "@/lib/i18n";

/** Pastas que o Windows Explorer sabe mostrar. O número da lista viaja pela sala: só acrescente no fim. */
export const PLACES = [
  { id: "computer", icon: "computer", name: () => tr("Meu computador", "My Computer") },
  { id: "disk", icon: "disk", name: () => tr("Disco local (C:)", "Local Disk (C:)") },
  { id: "documents", icon: "documents", name: () => tr("Meus documentos", "My Documents") },
  { id: "pictures", icon: "pictures", name: () => tr("Minhas imagens", "My Pictures") },
  { id: "music", icon: "music", name: () => tr("Minhas músicas", "My Music") },
  { id: "control", icon: "control", name: () => tr("Painel de controle", "Control Panel") },
  { id: "bin", icon: "bin", name: () => tr("Lixeira", "Recycle Bin") },
  { id: "network", icon: "network", name: () => tr("Meus locais de rede", "My Network Places") },
  { id: "windows", icon: "folder", name: () => "WINDOWS" },
  { id: "programs", icon: "folder", name: () => tr("Arquivos de programas", "Program Files") },
  { id: "system32", icon: "folder", name: () => "system32" },
  { id: "printers", icon: "printer", name: () => tr("Impressoras e aparelhos de fax", "Printers and Faxes") },
] as const;

export type PlaceId = (typeof PLACES)[number]["id"];
export const placeAt = (n: number) => PLACES[n] ?? PLACES[0];
export const placeNumber = (id: PlaceId) => PLACES.findIndex((p) => p.id === id);
