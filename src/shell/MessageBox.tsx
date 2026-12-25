"use client";
import { useEffect, useRef } from "react";
import { Icon } from "@/art/Icon";
import { tr } from "@/lib/i18n";
import { play } from "@/lib/sounds";

/** Pergunta que só esta pessoa vê. */
export function MessageBox({ title, text, icon, buttons, onClose }: { title: string; text: string; icon: string; buttons: [string, () => void][]; onClose: () => void }) {
  const first = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    first.current?.focus();
    play(icon === "error" ? "error" : "warning");
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [icon, onClose]);
  return (
    <div className="modal">
      <section className="win active box" role="alertdialog" aria-modal aria-label={title}>
        <header><h2>{title}</h2><div className="buttons"><button type="button" className="b-close" aria-label={tr("Fechar", "Close")} onClick={onClose} /></div></header>
        <div className="body message">
          <div className="words"><Icon name={icon} size={32} /><p>{text}</p></div>
          <div className="actions">{buttons.map(([label, pick], i) => <button key={label} type="button" ref={i ? undefined : first} className={`btn${i ? "" : " main"}`} onClick={pick}>{label}</button>)}</div>
        </div>
      </section>
    </div>
  );
}
