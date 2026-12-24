import { PROGRAMS, type Program } from "@/desktop/programs";
import { isMax, isMin, type Win } from "@/desktop/windows";
import { tr } from "@/lib/i18n";
import type { Session } from "@/sync/session";
import type { MenuItem } from "./Menu";

/** Menu de sistema: botão direito na barra de título ou no botão da barra de tarefas. */
export const winMenu = (session: Session, w: Win): MenuItem[] => [
  { label: tr("Restaurar", "Restore"), off: !isMin(w) && !isMax(w), onPick: () => (isMin(w) ? session.focus(w.id) : session.toggleMax(w.id)) },
  { label: tr("Minimizar", "Minimize"), off: isMin(w), onPick: () => session.minimize(w.id) },
  { label: tr("Maximizar", "Maximize"), off: isMax(w) || (PROGRAMS[w.p] as Program).fixed, onPick: () => session.toggleMax(w.id) },
  "-",
  { label: tr("Fechar", "Close"), bold: true, hint: "Alt+F4", onPick: () => session.close(w.id) },
];
