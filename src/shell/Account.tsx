"use client";
import { useState } from "react";
import { Avatar } from "@/art/Avatar";
import { AVATARS } from "@/art/avatars";
import { tr } from "@/lib/i18n";
import { displayName, saveProfile } from "@/sync/people";
import { useShell } from "./context";

/** Contas de usuário: escolher o retrato. Abre pelo menu Iniciar, clicando na foto, como no XP. */
export function Account({ onClose }: { onClose: () => void }) {
  const { session } = useShell();
  const [pick, setPick] = useState(session.profile.avatar);
  const [name, setName] = useState(session.profile.name);
  function save(e: React.FormEvent) {
    e.preventDefault();
    session.setProfile(pick, name.trim());
    saveProfile(session.profile);
    onClose();
  }
  return (
    <div className="modal">
      <section className="win active box account" role="dialog" aria-modal aria-label={tr("Contas de usuário", "User Accounts")}>
        <header><h2>{tr("Contas de usuário", "User Accounts")}</h2><div className="buttons"><button type="button" className="b-close" aria-label={tr("Fechar", "Close")} onClick={onClose} /></div></header>
        <form className="body" onSubmit={save}>
          <h3>{tr(`Escolha uma nova imagem para ${displayName(session.name, pick)}`, `Pick a new picture for ${displayName(session.name, pick)}`)}</h3>
          <div className="pictures">{AVATARS.map(([id, pt, en], i) => <button key={id} type="button" className={pick === i ? "on" : ""} aria-pressed={pick === i} aria-label={tr(pt, en)} onClick={() => setPick(i)}><Avatar a={i} size={48} /></button>)}</div>
          {session.kind === "friends" && <label>{tr("Nome:", "Name:")}<input value={name} maxLength={20} onChange={(e) => setName(e.target.value)} /></label>}
          <div className="actions"><button type="submit" className="btn main">OK</button><button type="button" className="btn" onClick={onClose}>{tr("Cancelar", "Cancel")}</button></div>
        </form>
      </section>
    </div>
  );
}
