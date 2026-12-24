"use client";
import { useState } from "react";
import { Icon } from "@/art/Sprite";
import type { Win } from "@/desktop/windows";
import { tr } from "@/lib/i18n";
import { play } from "@/lib/sounds";
import { useShell } from "@/shell/context";
import { programFor } from "./launch";

export default function Run({ win }: { win: Win }) {
  const { session, system } = useShell();
  const [text, setText] = useState("");
  function go(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    const id = programFor(text);
    if (!id) {
      play("error");
      return session.tell(text.trim(), tr("Não encontrei este programa. Tente calc, mspaint ou winmine.", "Cannot find this program. Try calc, mspaint or winmine."), "error");
    }
    session.close(win.id);
    if (id === "crash" || id === "shutdown") system(id);
    else session.open(id);
  }
  return (
    <form className="run" onSubmit={go}>
      <div><Icon name="run" size={36} /><p>{tr("Digite o nome de um programa e eu abro para você.", "Type the name of a program, and I will open it for you.")}</p></div>
      <label>{tr("Abrir:", "Open:")}<input autoFocus value={text} maxLength={60} list="programs" onChange={(e) => setText(e.target.value)} /></label>
      <datalist id="programs">{["calc", "cmd", "mspaint", "msnmsgr", "notepad", "taskmgr", "winmine", "wmplayer"].map((n) => <option key={n} value={n} />)}</datalist>
      <div className="actions"><button type="submit" className="btn main">OK</button><button type="button" className="btn" onClick={() => session.close(win.id)}>{tr("Cancelar", "Cancel")}</button></div>
    </form>
  );
}
