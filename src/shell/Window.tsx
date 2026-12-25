"use client";
import { memo, useRef, useState, type ComponentType, type PointerEvent as Ptr } from "react";
import { Icon } from "@/art/Icon";
import { PROGRAMS, type Program } from "@/desktop/programs";
import { fitInArea, iconOf, isMax, isMin, resizeBox, titleOf, type Area, type Win } from "@/desktop/windows";
import { tr, useLang } from "@/lib/i18n";
import { NOW } from "@/sync/tree";
import { useShell } from "./context";
import { ContextMenu } from "./Menu";
import { winMenu } from "./winMenu";

type Box = { x: number; y: number; w: number; h: number };
const STREAM = 80;
const EDGES = ["n", "s", "e", "w", "ne", "nw", "se", "sw"];

interface Props {
  win: Win;
  active: boolean;
  depth: number;
  area: Area;
  /** Conteúdo. Não depende da posição, então não é refeito durante o arraste. */
  view: ComponentType<{ win: Win }>;
}

const same = (a: Props, b: Props) =>
  a.active === b.active && a.depth === b.depth && a.area === b.area && a.view === b.view &&
  (Object.keys(a.win) as (keyof Win)[]).every((k) => a.win[k] === b.win[k]);

export const Window = memo(function Window({ win, active, depth, area, view: View }: Props) {
  useLang();
  const { session, phone } = useShell();
  const program: Program = PROGRAMS[win.p];
  const [held, setHeld] = useState<Box | null>(null);
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const gesture = useRef<{ x: number; y: number; box: Box; dir: string; last: number; now: Box } | null>(null);

  const { fixed, dialog } = program;
  const full = isMax(win) || (phone && !fixed);
  const min = isMin(win);
  const box = held ?? fitInArea(win, area);
  // No celular, janela de tamanho fixo fica no meio.
  const place = full ? { x: 0, y: 0, w: area.w, h: area.h } : phone ? { ...box, x: Math.max(0, (area.w - box.w) / 2), y: Math.max(0, (area.h - box.h) / 3) } : box;

  function start(e: Ptr, dir: string) {
    if (e.button !== 0 || full || phone) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    e.stopPropagation();
    session.focus(win.id);
    const from = fitInArea(win, area);
    gesture.current = { x: e.clientX, y: e.clientY, box: from, dir, last: 0, now: from };
  }

  function move(e: Ptr) {
    const g = gesture.current;
    if (!g) return;
    const dx = e.clientX - g.x, dy = e.clientY - g.y;
    if (!held && Math.abs(dx) + Math.abs(dy) < 3) return;
    const next = g.dir ? resizeBox(g.box, g.dir, dx, dy, program.min ?? { w: 160, h: 100 }) : { ...g.box, x: g.box.x + dx, y: g.box.y + dy };
    next.x = Math.min(Math.max(next.x, 80 - next.w), area.w - 60);
    next.y = Math.min(Math.max(next.y, 0), area.h - 26);
    g.now = next;
    setHeld(next);
    const t = performance.now();
    if (t - g.last > STREAM) {
      g.last = t;
      session.edit(win.id, g.dir ? { ...next } : { x: next.x, y: next.y });
    }
  }

  function end() {
    const g = gesture.current;
    gesture.current = null;
    if (!g || !held) return;
    session.edit(win.id, { ...g.now, z: NOW });
    setHeld(null);
  }

  const grip = { onPointerMove: move, onPointerUp: end, onPointerCancel: end };
  const title = titleOf(win);
  const remote = win.by !== session.uid;

  return (
    <section
      className={`win${active ? " active" : ""}${held ? " held" : ""}${full ? " full" : ""}${min ? " min" : ""}${remote ? " remote" : ""}`}
      style={{ zIndex: depth, width: place.w, height: place.h, ["--x" as string]: `${Math.round(place.x)}px`, ["--y" as string]: `${Math.round(place.y)}px` }}
      data-win={win.id}
      data-program={win.p}
      role="dialog"
      aria-label={title}
      inert={min}
      onPointerDown={() => session.focus(win.id)}
    >
      <header
        onPointerDown={(e) => start(e, "")} {...grip}
        onDoubleClick={() => !phone && session.toggleMax(win.id)}
        onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); setMenu({ x: e.clientX, y: e.clientY }); }}
      >
        {!dialog && <span className="sys" onDoubleClick={(e) => { e.stopPropagation(); session.close(win.id); }}><Icon name={iconOf(win)} size={16} /></span>}
        <h2>{title}</h2>
        <div className="buttons" onPointerDown={(e) => e.stopPropagation()} onDoubleClick={(e) => e.stopPropagation()}>
          {dialog ? (
            <button type="button" className="b-help" aria-label={tr("Ajuda", "Help")} onClick={() => session.tell(title, tr("Esta janela é de todos: o que você marcar aqui, vale para o computador inteiro.", "This window belongs to everyone: what you set here applies to the whole computer."), "help")} />
          ) : <>
            <button type="button" className="b-min" aria-label={tr("Minimizar", "Minimize")} onClick={() => session.minimize(win.id)} />
            {!phone && <button type="button" disabled={fixed} className={isMax(win) ? "b-restore" : "b-max"} aria-label={isMax(win) ? tr("Restaurar", "Restore") : tr("Maximizar", "Maximize")} onClick={() => session.toggleMax(win.id)} />}
          </>}
          <button type="button" className="b-close" aria-label={tr("Fechar", "Close")} onClick={() => session.close(win.id)} />
        </div>
      </header>
      <div className="body"><View win={win} /></div>
      {!full && !fixed && !phone && EDGES.map((dir) => <i key={dir} className={`edge ${dir}`} onPointerDown={(e) => start(e, dir)} {...grip} />)}
      {menu && <ContextMenu {...menu} items={winMenu(session, win)} onClose={() => setMenu(null)} />}
    </section>
  );
}, same);
