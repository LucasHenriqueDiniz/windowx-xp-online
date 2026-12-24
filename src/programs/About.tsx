"use client";
import type { Win } from "@/desktop/windows";
import { tr } from "@/lib/i18n";
import { useShell } from "@/shell/context";
import { Brand } from "@/shell/Screens";

export default function About({ win }: { win: Win }) {
  const { session } = useShell();
  return (
    <div className="about">
      <div className="banner"><Brand /></div>
      <p>{tr("Uma recriação, feita de saudade, da área de trabalho de 2001. Aqui ela é dividida: o que um mexe, os outros veem.", "A recreation, made out of nostalgia, of the 2001 desktop. Here it is shared: what one person moves, the others see.")}</p>
      <ul>
        <li>{tr("Janelas e ícones com o sinal de duas pessoas são de todos.", "Windows and icons with the two-people mark belong to everyone.")}</li>
        <li>{tr("Na praça ninguém escreve texto livre. Para isso, crie a sua sala.", "Nobody writes free text in the public square. For that, create your own room.")}</li>
        <li>{tr("Desenhos, sons e músicas são próprios.", "Artwork, sounds and music are original.")}</li>
      </ul>
      <p className="fine">{tr("Projeto de fã, sem ligação com a Microsoft. Windows é marca da Microsoft.", "Fan project, not affiliated with Microsoft. Windows is a trademark of Microsoft.")} <a href="https://github.com/LucasHenriqueDiniz/windowx-xp-online" target="_blank" rel="noreferrer">{tr("Código no GitHub", "Code on GitHub")}</a></p>
      <div className="actions"><button type="button" className="btn main" onClick={() => session.close(win.id)}>OK</button></div>
    </div>
  );
}
