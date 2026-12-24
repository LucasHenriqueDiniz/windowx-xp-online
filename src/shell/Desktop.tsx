"use client";
import { lazy, memo, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent as Ptr } from "react";
import { Icon } from "@/art/Sprite";
import { Wallpaper } from "@/art/Wallpaper";
import { CELL, layoutIcons } from "@/desktop/icons";
import { DESKTOP_ICONS, PROGRAMS, type ProgramId } from "@/desktop/programs";
import { isMin, topWindow, type Win } from "@/desktop/windows";
import { tr, useLang } from "@/lib/i18n";
import { useSignal } from "@/lib/signal";
import { Crash } from "./Crash";
import { Cursors } from "./Cursors";
import { ContextMenu, type MenuItem } from "./Menu";
import { useShell } from "./context";
import { Window } from "./Window";

// Cada programa só é baixado quando alguém abre.
const VIEWS: Record<ProgramId, React.LazyExoticComponent<React.ComponentType<{ win: Win }>>> = {
  computer: lazy(() => import("@/programs/Computer")),
  notepad: lazy(() => import("@/programs/Notepad")),
  paint: lazy(() => import("@/programs/Paint")),
  calc: lazy(() => import("@/programs/Calculator")),
  mines: lazy(() => import("@/programs/Minesweeper")),
  browser: lazy(() => import("@/programs/Browser")),
  messenger: lazy(() => import("@/programs/Messenger")),
  player: lazy(() => import("@/programs/Player")),
  display: lazy(() => import("@/programs/Display")),
  tasks: lazy(() => import("@/programs/Tasks")),
  cmd: lazy(() => import("@/programs/Cmd")),
  run: lazy(() => import("@/programs/Run")),
  bin: lazy(() => import("@/programs/Bin")),
  restore: lazy(() => import("@/programs/Restore")),
  about: lazy(() => import("@/programs/About")),
};

const View = memo(function View({ win }: { win: Win }) {
  const Program = VIEWS[win.p];
  return <Crash><Suspense fallback={<div className="loading"><span /></div>}><Program win={win} /></Suspense></Crash>;
}, (a, b) => a.win.id === b.win.id && a.win.t === b.win.t);

function Windows() {
  const { session } = useShell();
  const wins = useSignal(session.wins);
  const blurredAt = useSignal(session.blurredAt);
  const area = useSignal(session.area);
  const top = topWindow(wins);
  const order = useMemo(() => new Map([...wins].sort((a, b) => a.z - b.z).map((w, i) => [w.id, i + 10])), [wins]);
  return wins.map((win) => (
    <Window key={`${win.id}-${win.t}`} win={win} active={top?.id === win.id && top.z > blurredAt} depth={order.get(win.id) ?? 10} area={area} view={View} />
  ));
}

function DesktopIcons({ phone, area }: { phone: boolean; area: { w: number; h: number } }) {
  useLang();
  const { session } = useShell();
  const moved = useSignal(session.icons);
  const closed = useSignal(session.closed);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [drag, setDrag] = useState<{ id: string; dx: number; dy: number } | null>(null);
  const from = useRef<{ id: string; x: number; y: number } | null>(null);
  const [band, setBand] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const bandFrom = useRef<{ x: number; y: number } | null>(null);

  const cols = Math.max(1, Math.floor((area.w - 8) / CELL.w));
  const rows = Math.max(1, Math.floor((area.h - 8) / CELL.h));
  // No celular os ícones correm em linhas; no computador, em colunas.
  const cells = phone
    ? Object.fromEntries(DESKTOP_ICONS.map((id, i) => [id, { c: i % 4, r: Math.floor(i / 4) }]))
    : layoutIcons(DESKTOP_ICONS, moved, cols, rows);
  const cellW = phone ? area.w / 4 : CELL.w;
  const edge = phone ? 0 : 4;

  function drop(e: Ptr, id: ProgramId) {
    const f = from.current;
    from.current = null;
    if (!f || !drag) return;
    setDrag(null);
    const at = cells[id];
    const c = Math.min(cols - 1, Math.max(0, Math.round(at.c + (e.clientX - f.x) / CELL.w)));
    const r = Math.min(rows - 1, Math.max(0, Math.round(at.r + (e.clientY - f.y) / CELL.h)));
    const there = Object.entries(cells).find(([other, cell]) => other !== id && cell.c === c && cell.r === r);
    if (there) session.moveIcon(there[0], at.c, at.r);
    session.moveIcon(id, c, r);
  }

  return (
    <div
      className="icons"
      onPointerDown={(e) => {
        if (e.target !== e.currentTarget) return;
        session.blurredAt.set(session.shared.now());
        setPicked(new Set());
        if (e.button === 0 && e.pointerType === "mouse") {
          e.currentTarget.setPointerCapture(e.pointerId);
          bandFrom.current = { x: e.clientX, y: e.clientY };
        }
      }}
      onPointerMove={(e) => {
        const f = bandFrom.current;
        if (!f) return;
        const b = { x: Math.min(f.x, e.clientX), y: Math.min(f.y, e.clientY), w: Math.abs(e.clientX - f.x), h: Math.abs(e.clientY - f.y) };
        setBand(b);
        setPicked(new Set(DESKTOP_ICONS.filter((id) => {
          const x = edge + cells[id].c * cellW, y = 4 + cells[id].r * CELL.h;
          return x < b.x + b.w && x + cellW > b.x && y < b.y + b.h && y + CELL.h > b.y;
        })));
      }}
      onPointerUp={() => { bandFrom.current = null; setBand(null); }}
    >
      {DESKTOP_ICONS.map((id) => {
        const cell = cells[id];
        const name = PROGRAMS[id].name();
        const moving = drag?.id === id ? drag : null;
        return (
          <button
            key={id}
            type="button"
            data-icon={id}
            className={`icon${picked.has(id) ? " picked" : ""}${moving ? " moving" : ""}`}
            style={{ width: cellW, height: CELL.h, transform: `translate(${edge + cell.c * cellW + (moving?.dx ?? 0)}px, ${4 + cell.r * CELL.h + (moving?.dy ?? 0)}px)` }}
            onPointerDown={(e) => {
              setPicked(e.ctrlKey || e.metaKey ? new Set([...picked, id]) : new Set([id]));
              if (phone || e.button !== 0) return;
              from.current = { id, x: e.clientX, y: e.clientY };
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              const f = from.current;
              if (f?.id !== id) return;
              const dx = e.clientX - f.x, dy = e.clientY - f.y;
              if (drag || Math.abs(dx) + Math.abs(dy) > 5) setDrag({ id, dx, dy });
            }}
            onPointerUp={(e) => drop(e, id)}
            onPointerCancel={() => { from.current = null; setDrag(null); }}
            onClick={(e) => (phone || e.detail === 0) && session.open(id)}
            onDoubleClick={() => !phone && session.open(id)}
          >
            <Icon name={id === "bin" && closed.length ? "binfull" : PROGRAMS[id].icon} size={44} />
            <span>{name}</span>
          </button>
        );
      })}
      {band && <div className="band" style={{ left: band.x, top: band.y, width: band.w, height: band.h }} />}
    </div>
  );
}

export function Desktop() {
  const { session, phone } = useShell();
  const wall = useSignal(session.wall);
  const shake = useSignal(session.shake);
  const ref = useRef<HTMLDivElement>(null);
  const area = useSignal(session.area);
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => session.area.set({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const seen = new ResizeObserver(measure);
    seen.observe(el);
    return () => seen.disconnect();
  }, [session]);

  // Tremida do "chamar atenção".
  useEffect(() => {
    if (!shake || !ref.current) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    ref.current.animate(
      [0, -9, 8, -7, 7, -5, 5, -3, 0].map((x, i) => ({ transform: `translate(${x}px, ${i % 2 ? 5 : -4}px)` })),
      { duration: 620 },
    );
  }, [shake]);

  function track(e: Ptr) {
    const base = ref.current?.getBoundingClientRect();
    if (!base) return;
    const down = e.buttons > 0;
    const win = (e.target as Element).closest?.<HTMLElement>('[data-win^="s:"]');
    if (win) {
      const r = win.getBoundingClientRect();
      session.pointer(((e.clientX - r.left) / r.width) * 1000, ((e.clientY - r.top) / r.height) * 1000, win.dataset.win!.slice(2), down);
    } else session.pointer(e.clientX - base.left, e.clientY - base.top, "d", down);
  }

  const items: MenuItem[] = [
    { label: tr("Alinhar ícones", "Line up icons"), onPick: () => session.resetIcons() },
    { label: tr("Mostrar a área de trabalho", "Show the desktop"), onPick: () => session.minimizeAll(), off: !session.wins.get().some((w) => !isMin(w)) },
    "-",
    { label: tr("Novo desenho", "New drawing"), onPick: () => session.open("paint") },
    { label: tr("Novo texto", "New text document"), onPick: () => session.open("notepad") },
    { label: tr("Chamar a atenção de todos", "Nudge everyone"), onPick: () => void session.say("n"), off: session.kind === "solo" },
    "-",
    { label: tr("Propriedades", "Properties"), onPick: () => session.open("display") },
  ];

  return (
    <main
      className="desktop"
      ref={ref}
      onPointerMove={track}
      onPointerDownCapture={track}
      onPointerUpCapture={track}
      onContextMenu={(e) => {
        if ((e.target as Element).closest(".win")) return;
        e.preventDefault();
        setMenu({ x: e.clientX, y: e.clientY });
      }}
    >
      <Wallpaper id={wall} />
      <DesktopIcons phone={phone} area={area} />
      <Windows />
      <Cursors />
      {menu && <ContextMenu {...menu} items={items} onClose={() => setMenu(null)} />}
    </main>
  );
}
