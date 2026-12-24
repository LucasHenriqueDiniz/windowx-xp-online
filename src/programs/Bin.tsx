"use client";
import { useState } from "react";
import { Icon } from "@/art/Sprite";
import { PROGRAMS } from "@/desktop/programs";
import { getLang, tr } from "@/lib/i18n";
import { useSignal } from "@/lib/signal";
import { play } from "@/lib/sounds";
import { useShell } from "@/shell/context";

/** A lixeira guarda as janelas que você fechou, com o que tinha dentro. */
export default function Bin() {
  const { session } = useShell();
  const closed = useSignal(session.closed);
  const [picked, setPicked] = useState<number | null>(null);
  const item = closed.find((c) => c.key === picked);
  function restore() {
    if (!item || !session.open(item.p, item.data)) return;
    session.closed.set(closed.filter((c) => c !== item));
    setPicked(null);
  }
  return (
    <div className="bin">
      <div className="toolbar">
        <button type="button" className="btn" disabled={!item} onClick={restore}>{tr("Restaurar", "Restore")}</button>
        <button type="button" className="btn" disabled={!closed.length} onClick={() => { session.closed.set([]); setPicked(null); play("trash"); }}>{tr("Esvaziar", "Empty")}</button>
      </div>
      {closed.length ? (
        <div className="rows">
          {closed.map((c) => (
            <button key={c.key} type="button" className={picked === c.key ? "on" : ""} onClick={() => setPicked(c.key)} onDoubleClick={restore}>
              <Icon name={PROGRAMS[c.p].icon} size={28} /><span>{PROGRAMS[c.p].name()}<small>{c.data ? tr("com conteúdo", "with content") : tr("vazia", "empty")}</small></span>
              <time>{new Date(c.at).toLocaleTimeString(getLang() === "pt" ? "pt-BR" : "en-US", { hour: "2-digit", minute: "2-digit" })}</time>
            </button>
          ))}
        </div>
      ) : <p className="hint">{tr("Vazia. As janelas que você fechar vêm para cá e dá para trazer de volta.", "Empty. Windows you close end up here, and you can bring them back.")}</p>}
    </div>
  );
}
