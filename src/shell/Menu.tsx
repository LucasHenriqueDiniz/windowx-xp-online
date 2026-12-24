"use client";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

export type MenuItem = "-" | { label: string; onPick?: () => void; off?: boolean; mark?: boolean; bold?: boolean; hint?: string };

function MenuList({ items, onDone }: { items: MenuItem[]; onDone: () => void }) {
  return (
    <div className="menu" role="menu">
      {items.map((item, i) =>
        item === "-" ? <hr key={i} /> : (
          <button key={i} type="button" role="menuitem" disabled={item.off} className={item.bold ? "bold" : ""} onClick={() => { onDone(); item.onPick?.(); }}>
            <i>{item.mark ? "✓" : ""}</i><span>{item.label}</span>{item.hint && <kbd>{item.hint}</kbd>}
          </button>
        ),
      )}
    </div>
  );
}

function useDismiss(onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  useEffect(() => void (close.current = onClose));
  useEffect(() => {
    const down = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && close.current();
    const key = (e: KeyboardEvent) => e.key === "Escape" && close.current();
    window.addEventListener("pointerdown", down, true);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("pointerdown", down, true);
      window.removeEventListener("keydown", key);
    };
  }, []);
  return ref;
}

/** Menu do botão direito, que nunca sai da tela. */
export function ContextMenu({ x, y, items, onClose }: { x: number; y: number; items: MenuItem[]; onClose: () => void }) {
  const ref = useDismiss(onClose);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const { width, height } = el.getBoundingClientRect();
    el.style.left = `${Math.max(2, Math.min(x, innerWidth - width - 2))}px`;
    el.style.top = `${y + height > innerHeight ? Math.max(2, y - height) : y}px`;
    el.querySelector<HTMLButtonElement>("button:not(:disabled)")?.focus({ preventScroll: true });
  }, [ref, x, y]);
  return <div ref={ref} className="context" style={{ left: x, top: y }} onContextMenu={(e) => e.preventDefault()}><MenuList items={items} onDone={onClose} /></div>;
}

/** Barra de menus dos programas: Arquivo, Editar… */
export function MenuBar({ menus, children }: { menus: [string, MenuItem[]][]; children?: ReactNode }) {
  const [open, setOpen] = useState<number | null>(null);
  const ref = useDismiss(() => setOpen(null));
  return (
    <div className="menubar" ref={ref} role="menubar">
      {menus.map(([label, items], i) => (
        <div key={label}>
          <button type="button" className={open === i ? "on" : ""} aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)} onPointerEnter={() => open !== null && setOpen(i)}>{label}</button>
          {open === i && <MenuList items={items} onDone={() => setOpen(null)} />}
        </div>
      ))}
      {children}
    </div>
  );
}
