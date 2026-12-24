"use client";
import { useEffect, useRef } from "react";
import { ORIGINAL, xp } from "@/art/mode";
import { useSignal } from "@/lib/signal";
import { useLang } from "@/lib/i18n";
import { COLORS, displayName, type Person } from "@/sync/people";
import { useShell } from "./context";

/** Setas dos outros. A posição vai direto para o elemento, sem passar pelo React. */
export function Cursors() {
  useLang();
  const { session } = useShell();
  const people = useSignal(session.people);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const place = (p: Person) => {
      const el = box.current?.querySelector<HTMLElement>(`[data-uid="${CSS.escape(p.uid)}"]`);
      if (!el) return;
      let { x, y } = p;
      // Quem acabou de entrar ainda não mexeu o mouse, e no celular talvez nunca mexa.
      let visible = p.x > 0 || p.y > 0;
      if (p.o !== "d") {
        // Sobre uma janela, a posição vem em milésimos do tamanho dela: vale para qualquer tela.
        const win = document.querySelector(`[data-win="${CSS.escape(p.o.replace("c", ""))}"]:not(.min)${p.o.endsWith("c") ? " [data-ground]" : ""}`);
        const base = box.current?.getBoundingClientRect();
        if (win && base) {
          const r = win.getBoundingClientRect();
          x = r.left - base.left + (p.x / 1000) * r.width;
          y = r.top - base.top + (p.y / 1000) * r.height;
        } else visible = false;
      }
      el.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
      el.classList.toggle("on", visible);
      el.classList.toggle("down", p.d);
    };
    session.moved.add(place);
    return () => void session.moved.delete(place);
  }, [session]);

  return (
    <div className="cursors" ref={box} aria-hidden>
      {people.filter((p) => p.uid !== session.uid).slice(0, 30).map((p) => (
        <div key={p.uid} data-uid={p.uid} className="cursor">
          {ORIGINAL ? <img src={xp("cursor/arrow.png")} width={32} height={32} alt="" /> : <svg width="18" height="24" viewBox="0 0 18 24"><path d="M1 1v18l4.500-4.200L8.600 22l3.300-1.500-3-6.800H15z" fill={COLORS[p.c]} stroke="#fff" strokeWidth="1.500" strokeLinejoin="round" /></svg>}
          <span style={{ borderLeftColor: COLORS[p.c] }}>{displayName(p.n, p.a)}</span>
        </div>
      ))}
    </div>
  );
}
