"use client";
import { Pic } from "@/art/Icon";
import type { Win } from "@/desktop/windows";
import { tr } from "@/lib/i18n";
import { useShell } from "@/shell/context";
import { Brand } from "@/shell/Screens";
import { displayName } from "@/sync/people";

export default function About({ win }: { win: Win }) {
  const { session } = useShell();
  return (
    <div className="about">
      <div className="banner"><Brand small /></div>
      <div className="facts">
        <Pic name="logo" w={36} h={32} />
        <div>
          <p>Windows XP Online<br />{tr("Versão 5.1 (feita por fãs, 2026)", "Version 5.1 (fan made, 2026)")}</p>
          <p>{tr("Um Windows só, para todo mundo ao mesmo tempo. O que alguém abre, arrasta ou estraga, estraga para todos. A cada 20 minutos ele reinicia e volta arrumado.", "One Windows for everyone at the same time. Whatever someone opens, drags or breaks is broken for all. Every 20 minutes it restarts, nice and tidy.")}</p>
          <p>{tr("Homenagem de fã, sem ligação com a Microsoft. Windows, os ícones, sons e papéis de parede do Windows XP são da Microsoft.", "A fan tribute, not affiliated with Microsoft. Windows and the Windows XP icons, sounds and wallpapers belong to Microsoft.")} <a href="https://github.com/LucasHenriqueDiniz/windowx-xp-online" target="_blank" rel="noreferrer">{tr("Código no GitHub", "Code on GitHub")}</a></p>
          <hr />
          <p>{tr("Este produto está sendo usado por:", "This product is being used by:")}<br /><span>{displayName(session.name, session.profile.avatar)}{session.kind !== "solo" && tr(" e quem mais estiver aqui", " and whoever else is here")}</span></p>
        </div>
      </div>
      <div className="actions"><button type="button" className="btn main" onClick={() => session.close(win.id)}>OK</button></div>
    </div>
  );
}
