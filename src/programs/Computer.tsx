"use client";
import { useState } from "react";
import { Avatar } from "@/art/Avatar";
import { Icon } from "@/art/Sprite";
import { PROGRAMS, type ProgramId } from "@/desktop/programs";
import { tr } from "@/lib/i18n";
import { useSignal } from "@/lib/signal";
import { play } from "@/lib/sounds";
import { useShell } from "@/shell/context";
import { displayName } from "@/sync/people";

type Place = "root" | "disk" | "cd" | "people";

export default function Computer() {
  const { session, phone } = useShell();
  const people = useSignal(session.people);
  const [trail, setTrail] = useState<Place[]>(["root"]);
  const [picked, setPicked] = useState<string | null>(null);
  const place = trail[trail.length - 1];
  const go = (p: Place) => { setTrail(p === "root" ? ["root"] : [...trail, p]); setPicked(null); play("click"); };

  const TITLES: Record<Place, string> = {
    root: tr("Meu Computador", "My Computer"),
    disk: tr("Disco local (C:)", "Local Disk (C:)"),
    cd: tr("CD do primo (D:)", "Cousin's CD (D:)"),
    people: tr("Pessoas neste computador", "People on this computer"),
  };

  const entry = (id: string, icon: string, name: string, info: string, onOpen: () => void) => (
    <button
      key={id} type="button" className={picked === id ? "on" : ""}
      onClick={(e) => { setPicked(id); if (phone || e.detail === 0) onOpen(); }}
      onDoubleClick={() => !phone && onOpen()}
    >
      <Icon name={icon} size={40} /><span>{name}<small>{info}</small></span>
    </button>
  );
  const programs = (Object.keys(PROGRAMS) as ProgramId[]).filter((id) => id !== "computer" && id !== "bin");

  return (
    <div className="explorer">
      <div className="toolbar">
        <button type="button" disabled={trail.length < 2} onClick={() => { setTrail(trail.slice(0, -1)); setPicked(null); }}><i className="go back" />{tr("Voltar", "Back")}</button>
        <button type="button" disabled={place === "root"} onClick={() => go("root")}><i className="go up" />{tr("Acima", "Up")}</button>
        <span className="path"><Icon name="computer" size={16} />{TITLES[place]}</span>
      </div>
      <div className="panes">
        <aside>
          <section><h3>{tr("Tarefas do sistema", "System Tasks")}</h3>
            <button type="button" onClick={() => session.open("tasks")}><Icon name="tasks" size={16} />{tr("Ver o que está aberto", "See what is running")}</button>
            <button type="button" onClick={() => session.open("display")}><Icon name="display" size={16} />{tr("Trocar o papel de parede", "Change the wallpaper")}</button>
          </section>
          <section><h3>{tr("Outros locais", "Other Places")}</h3>
            {(["root", "disk", "people"] as Place[]).filter((p) => p !== place).map((p) => <button key={p} type="button" onClick={() => go(p)}><Icon name={p === "root" ? "computer" : p === "disk" ? "disk" : "messenger"} size={16} />{TITLES[p]}</button>)}
          </section>
        </aside>
        <div className="files">
          {place === "root" && <>
            <h4>{tr("Discos", "Drives")}</h4>
            <div>{entry("disk", "disk", TITLES.disk, tr("4,2 GB livres de 40 GB", "4.2 GB free of 40 GB"), () => go("disk"))}{entry("cd", "cd", TITLES.cd, tr("700 MB, riscado", "700 MB, scratched"), () => go("cd"))}</div>
            <h4>{tr("Quem usa", "Who uses it")}</h4>
            <div>{entry("people", "messenger", TITLES.people, session.kind === "solo" ? tr("só você", "just you") : `${people.length}`, () => go("people"))}</div>
          </>}
          {place === "disk" && <div>{programs.map((id) => entry(id, PROGRAMS[id].icon, PROGRAMS[id].name(), tr("Programa", "Program"), () => session.open(id)))}</div>}
          {place === "cd" && <div>
            {entry("mix", "player", tr("As melhores (cópia) (2).mix", "best of (copy) (2).mix"), tr("3 músicas", "3 songs"), () => session.open("player"))}
            {entry("vir", "warning", tr("fotos_da_festa.jpg.exe", "party_pics.jpg.exe"), "13 KB", () => { play("error"); session.tell(tr("Quase!", "Nice try!"), tr("Todo mundo já clicou num desses. Este não faz nada.", "Everyone clicked one of these once. This one does nothing."), "warning"); })}
          </div>}
          {place === "people" && <ul className="folk">
            {session.kind === "solo" ? <li><Avatar a={session.profile.avatar} size={40} />{displayName(session.name, session.profile.avatar)}</li>
              : people.map((p) => <li key={p.uid}><Avatar a={p.a} size={40} />{displayName(p.n, p.a)}</li>)}
          </ul>}
        </div>
      </div>
    </div>
  );
}
