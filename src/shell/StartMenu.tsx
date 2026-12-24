"use client";
import { useEffect, useRef, useState } from "react";
import { Avatar } from "@/art/Avatar";
import { Icon } from "@/art/Sprite";
import { PROGRAMS, type ProgramId } from "@/desktop/programs";
import { tr, useLang } from "@/lib/i18n";
import { displayName } from "@/sync/people";
import { useShell } from "./context";

const PINNED: ProgramId[] = ["browser", "messenger"];
const OFTEN: ProgramId[] = ["mines", "paint", "notepad", "calc", "player"];
const PLACES: ProgramId[] = ["computer", "bin"];
const SYSTEM: ProgramId[] = ["display", "tasks", "restore"];
const TOOLS: ProgramId[] = ["about", "cmd", "run"];

export function StartMenu({ onClose, onInvite }: { onClose: () => void; onInvite: () => void }) {
  useLang();
  const { session, system } = useShell();
  const [all, setAll] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const run = (id: ProgramId) => { session.open(id); onClose(); };

  useEffect(() => {
    ref.current?.querySelector<HTMLButtonElement>(".cols button")?.focus({ preventScroll: true });
  }, []);

  function keys(e: React.KeyboardEvent) {
    if (e.key === "Escape") return onClose();
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const buttons = [...(ref.current?.querySelectorAll<HTMLButtonElement>("button") ?? [])];
    const i = buttons.indexOf(document.activeElement as HTMLButtonElement);
    buttons[(i + (e.key === "ArrowDown" ? 1 : -1) + buttons.length) % buttons.length]?.focus();
  }

  const item = (id: ProgramId, size: number, bold = false, sub?: string) => (
    <button key={id} type="button" className={bold ? "bold" : ""} onClick={() => run(id)}>
      <Icon name={PROGRAMS[id].icon} size={size} /><span>{PROGRAMS[id].name()}{sub && <small>{sub}</small>}</span>
    </button>
  );

  const room = session.kind === "plaza" ? tr("Praça pública", "Public square") : session.kind === "friends" ? tr("Sala de amigos", "Friends' room") : tr("Só neste computador", "Only on this computer");

  return (
    <div className="start" ref={ref} onKeyDown={keys}>
      <header><Avatar a={session.profile.avatar} size={46} /><div><strong>{displayName(session.name, session.profile.avatar)}</strong><small>{room}</small></div></header>
      <div className="cols">
        <div className="left">
          {all ? (
            <div className="all">{(Object.keys(PROGRAMS) as ProgramId[]).sort((a, b) => PROGRAMS[a].name().localeCompare(PROGRAMS[b].name())).map((id) => item(id, 22))}</div>
          ) : (
            <>
              {PINNED.map((id) => item(id, 34, true, id === "browser" ? tr("Sites como eram", "Sites as they were") : tr("Quem está na sala", "Who is in the room")))}
              <hr />
              {OFTEN.map((id) => item(id, 30))}
            </>
          )}
          <hr className="push" />
          <button type="button" className="more bold" onClick={() => setAll(!all)}>{all ? tr("Voltar", "Back") : tr("Todos os programas", "All Programs")}<i className={all ? "back" : ""} /></button>
        </div>
        <div className="right">
          {PLACES.map((id) => item(id, 24, true))}
          {session.kind === "friends" && <button type="button" className="bold" onClick={() => { onInvite(); onClose(); }}><Icon name="link" size={24} /><span>{tr("Chamar amigos", "Invite friends")}</span></button>}
          <hr />
          {SYSTEM.map((id) => item(id, 24))}
          <hr />
          {TOOLS.map((id) => item(id, 24))}
        </div>
      </div>
      <footer>
        <button type="button" onClick={() => system("logoff")}><Icon name="logoff" size={24} />{tr("Trocar de sala", "Change room")}</button>
        <button type="button" onClick={() => system("shutdown")}><Icon name="power" size={24} />{tr("Desligar", "Turn Off")}</button>
      </footer>
    </div>
  );
}
