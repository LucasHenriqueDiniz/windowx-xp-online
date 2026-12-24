"use client";
import { useState } from "react";
import { Icon } from "@/art/Sprite";
import type { Win } from "@/desktop/windows";
import { tr } from "@/lib/i18n";
import { play } from "@/lib/sounds";
import { useShell } from "@/shell/context";

export default function Restore({ win }: { win: Win }) {
  const { session } = useShell();
  const [sure, setSure] = useState(false);
  const all = session.kind !== "solo";
  function go() {
    if (!sure) return setSure(true);
    session.restoreAll();
    play("logon");
    session.close(win.id);
    session.tell(tr("Pronto", "Done"), tr("A área de trabalho voltou ao começo.", "The desktop is back to the start."), "restore");
  }
  return (
    <div className="restore">
      <div><Icon name="restore" size={64} /><p>{tr("Volta a área de trabalho para o começo: fecha as janelas, alinha os ícones e devolve o papel de parede da colina.", "Takes the desktop back to the start: closes the windows, lines up the icons and brings back the hill wallpaper.")}</p></div>
      {all && <p className="warn"><Icon name="warning" size={20} />{tr("Isso vale para todos na sala, e o que estava nas janelas se perde.", "This affects everyone in the room, and what was in the windows is lost.")}</p>}
      <div className="actions"><button type="button" className="btn main" onClick={go}>{sure ? tr("Restaurar mesmo assim", "Restore anyway") : tr("Restaurar", "Restore")}</button><button type="button" className="btn" onClick={() => session.close(win.id)}>{tr("Cancelar", "Cancel")}</button></div>
    </div>
  );
}
