"use client";
import { useState } from "react";
import { Icon } from "@/art/Icon";
import type { Win } from "@/desktop/windows";
import { getLang, tr } from "@/lib/i18n";
import { play } from "@/lib/sounds";
import { useShell } from "@/shell/context";

export default function Restore({ win }: { win: Win }) {
  const { session } = useShell();
  const [sure, setSure] = useState(false);
  const world = session.world.get();
  const point = new Date(world?.at ?? win.t).toLocaleTimeString(getLang() === "pt" ? "pt-BR" : "en-US", { hour: "2-digit", minute: "2-digit" });
  async function go() {
    if (!sure) return setSure(true);
    if (await session.restart(3)) return;
    play("error");
    setSure(false);
    const min = Math.max(1, Math.ceil(session.restIn() / 60_000));
    session.tell(tr("Restauração do sistema", "System Restore"), tr(`O computador acabou de reiniciar. Tente de novo em ${min} min.`, `The computer has just restarted. Try again in ${min} min.`), "warning");
  }
  return (
    <div className="restore">
      <aside><Icon name="restore" size={48} /><strong>{tr("Restauração do sistema", "System Restore")}</strong></aside>
      <main>
        <h3>{sure ? tr("Confirmar seleção do ponto de restauração", "Confirm Restore Point Selection") : tr("Bem-vindo à Restauração do sistema", "Welcome to System Restore")}</h3>
        <p>{tr(`Ponto de restauração selecionado: hoje, ${point}, antes da bagunça.`, `Selected restore point: today, ${point}, before the mess.`)}</p>
        <p>{tr("Todas as janelas fecham, os ícones voltam do lixo e o papel de parede volta a ser o da colina.", "All windows close, icons come back from the bin and the hill wallpaper returns.")}</p>
        {session.kind !== "solo" && <p className="warn"><Icon name="warning" size={16} />{tr("Isso vale para todas as pessoas neste computador.", "This affects everyone on this computer.")}</p>}
        <div className="actions"><button type="button" className="btn" disabled={!sure} onClick={() => setSure(false)}>{tr("< Voltar", "< Back")}</button><button type="button" className="btn main" onClick={() => void go()}>{sure ? tr("Restaurar", "Restore") : tr("Avançar >", "Next >")}</button><button type="button" className="btn" onClick={() => session.close(win.id)}>{tr("Cancelar", "Cancel")}</button></div>
      </main>
    </div>
  );
}
