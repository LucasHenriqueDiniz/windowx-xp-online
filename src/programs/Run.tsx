"use client";
import { useState } from "react";
import { Icon } from "@/art/Icon";
import type { Win } from "@/desktop/windows";
import { tr } from "@/lib/i18n";
import { useShell } from "@/shell/context";
import { programFor } from "./launch";

export default function Run({ win }: { win: Win }) {
  const { session, system } = useShell();
  const [text, setText] = useState("");
  function go(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    const found = programFor(text);
    if (!found) return session.open("error", "0");
    session.close(win.id);
    if (typeof found === "string") system(found);
    else session.open(...found);
  }
  return (
    <form className="run" onSubmit={go}>
      <div className="words"><Icon name="run" size={32} /><p>{tr("Digite o nome de um programa, pasta, documento ou recurso da Internet e o Windows o abrirá para você.", "Type the name of a program, folder, document, or Internet resource, and Windows will open it for you.")}</p></div>
      <label><span>{tr("Abrir:", "Open:")}</span><input autoFocus value={text} maxLength={60} list="programs" autoCapitalize="off" spellCheck={false} onChange={(e) => setText(e.target.value)} /></label>
      <datalist id="programs">{["calc", "cmd", "control", "explorer", "iexplore", "mspaint", "msnmsgr", "notepad", "taskmgr", "winmine", "winver", "wmplayer"].map((n) => <option key={n} value={n} />)}</datalist>
      <div className="actions"><button type="submit" className="btn main" disabled={!text.trim()}>OK</button><button type="button" className="btn" onClick={() => session.close(win.id)}>{tr("Cancelar", "Cancel")}</button><button type="button" className="btn" onClick={() => session.open("computer", "1")}>{tr("Procurar…", "Browse…")}</button></div>
    </form>
  );
}
