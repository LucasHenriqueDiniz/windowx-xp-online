"use client";
import { useState } from "react";
import { Wallpaper, WALLS } from "@/art/Wallpaper";
import type { Win } from "@/desktop/windows";
import { getLang, setLang, tr, useLang } from "@/lib/i18n";
import { useSignal } from "@/lib/signal";
import { SAVER_KEY } from "@/shell/App";
import { useShell } from "@/shell/context";

export default function Display({ win }: { win: Win }) {
  useLang();
  const { session, system } = useShell();
  const wall = useSignal(session.wall);
  const [pick, setPick] = useState(wall);
  const [saver, setSaver] = useState(() => localStorage.getItem(SAVER_KEY) !== "off");
  const apply = () => { if (pick !== wall) session.setWall(pick); };
  return (
    <div className="display">
      <div className="monitor"><div><Wallpaper id={pick} /></div></div>
      <fieldset>
        <legend>{tr("Papel de parede", "Wallpaper")}</legend>
        <ul role="listbox" aria-label={tr("Papel de parede", "Wallpaper")}>
          {WALLS.map((w) => <li key={w.id} role="option" aria-selected={pick === w.id}><button type="button" className={pick === w.id ? "on" : ""} onClick={() => setPick(w.id)}>{w.name()}</button></li>)}
        </ul>
        {session.kind !== "solo" && <small>{tr("Muda para todo mundo da sala.", "Changes for everyone in the room.")}</small>}
      </fieldset>
      <fieldset className="row">
        <label><input type="checkbox" checked={saver} onChange={(e) => { setSaver(e.target.checked); localStorage.setItem(SAVER_KEY, e.target.checked ? "on" : "off"); }} /> {tr("Proteção de tela", "Screen saver")}</label>
        <button type="button" className="btn" onClick={() => system("standby")}>{tr("Testar", "Preview")}</button>
        <select value={getLang()} aria-label={tr("Idioma", "Language")} onChange={(e) => setLang(e.target.value === "en" ? "en" : "pt")}><option value="pt">Português</option><option value="en">English</option></select>
      </fieldset>
      <div className="actions">
        <button type="button" className="btn main" onClick={() => { apply(); session.close(win.id); }}>OK</button>
        <button type="button" className="btn" onClick={() => session.close(win.id)}>{tr("Cancelar", "Cancel")}</button>
        <button type="button" className="btn" disabled={pick === wall} onClick={apply}>{tr("Aplicar", "Apply")}</button>
      </div>
    </div>
  );
}
