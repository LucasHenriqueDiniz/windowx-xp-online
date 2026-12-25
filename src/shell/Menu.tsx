"use client";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Icon } from "@/art/Icon";

export type MenuItem = "-" | { label: string; onPick?: () => void; off?: boolean; mark?: boolean; bold?: boolean; hint?: string; icon?: string; sub?: MenuItem[] };

/** Submenu que abre para o lado e vira para o outro quando não cabe. No celular abre embaixo, sem flutuar. */
function Flyout({ items, onDone }: { items: MenuItem[]; onDone: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || getComputedStyle(el).position === "static") return;
    const r = el.getBoundingClientRect();
    if (r.right > innerWidth) el.classList.add("flip");
    if (r.bottom > innerHeight) el.style.top = `${Math.max(-r.top, innerHeight - r.bottom) - 3}px`;
  }, []);
  return <div className="flyout" ref={ref}><MenuList items={items} onDone={onDone} /></div>;
}

export function MenuList({ items, onDone }: { items: MenuItem[]; onDone: () => void }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className="menu" role="menu">
      {items.map((item, i) =>
        item === "-" ? <hr key={i} /> : (
          <div key={i} className={open === i && item.sub ? "open" : ""} onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(i)}>
            <button
              type="button" role="menuitem" disabled={item.off} className={item.bold ? "bold" : ""} aria-haspopup={item.sub ? "menu" : undefined} aria-expanded={item.sub ? open === i : undefined}
              onClick={(e) => { if (item.sub) return setOpen(open === i && e.detail !== 0 && !matchMedia("(hover: hover)").matches ? null : i); onDone(); item.onPick?.(); }}
            >
              <i>{item.mark ? <b className="tick" /> : item.icon ? <Icon name={item.icon} size={16} /> : null}</i><span>{item.label}</span>{item.hint && <kbd>{item.hint}</kbd>}{item.sub && <b className="arrow" />}
            </button>
            {item.sub && open === i && <Flyout items={item.sub} onDone={onDone} />}
          </div>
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
  // Fora da janela que o abriu: dentro dela, a posição contaria a partir da janela, e não da tela.
  return createPortal(<div ref={ref} className="context" style={{ left: x, top: y }} onContextMenu={(e) => e.preventDefault()}><MenuList items={items} onDone={onClose} /></div>, document.querySelector(".room") ?? document.body);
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
