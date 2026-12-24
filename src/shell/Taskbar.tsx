"use client";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/art/Sprite";
import { PROGRAMS } from "@/desktop/programs";
import { isMax, isMin, topWindow, type Win } from "@/desktop/windows";
import { getLang, tr, useLang } from "@/lib/i18n";
import { useSignal } from "@/lib/signal";
import { getVolume, play, setVolume } from "@/lib/sounds";
import type { Balloon } from "@/sync/session";
import { useShell } from "./context";
import { ContextMenu, type MenuItem } from "./Menu";
import { StartMenu } from "./StartMenu";

const clock = () => new Date().toLocaleTimeString(getLang() === "pt" ? "pt-BR" : "en-US", { hour: "2-digit", minute: "2-digit" });

function Clock() {
  useLang();
  const [now, setNow] = useState(clock);
  useEffect(() => {
    const timer = setInterval(() => setNow(clock()), 1000);
    return () => clearInterval(timer);
  }, []);
  return <time title={new Date().toLocaleDateString(getLang() === "pt" ? "pt-BR" : "en-US", { dateStyle: "full" })}>{now}</time>;
}

function VolumeButton() {
  const [open, setOpen] = useState(false);
  const [level, setLevel] = useState(getVolume);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    window.addEventListener("pointerdown", down, true);
    return () => window.removeEventListener("pointerdown", down, true);
  }, [open]);
  const change = (v: number) => { setLevel(v); setVolume(v); };
  return (
    <div className="volume" ref={ref}>
      <button type="button" aria-label="Volume" aria-expanded={open} onClick={() => setOpen(!open)}><Icon name={level ? "volume" : "mute"} size={18} /></button>
      {open && (
        <div className="pop">
          <span>Volume</span>
          <input type="range" min="0" max="1" step="0.05" value={level} aria-label="Volume" onChange={(e) => change(Number(e.target.value))} onPointerUp={() => play("ding")} />
          <label><input type="checkbox" checked={level === 0} onChange={() => change(level ? 0 : 0.6)} /> {tr("Mudo", "Mute")}</label>
        </div>
      )}
    </div>
  );
}

function BalloonTip({ balloon, onClose }: { balloon: Balloon; onClose: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 6500);
    return () => clearTimeout(timer);
  }, [onClose]);
  return (
    <div className="balloon" role="status">
      <Icon name={balloon.icon} size={20} />
      <div><strong>{balloon.title}</strong><p>{balloon.body}</p></div>
      <button type="button" aria-label={tr("Fechar aviso", "Close notice")} onClick={onClose}>×</button>
    </div>
  );
}

export function Taskbar({ onInvite }: { onInvite: () => void }) {
  useLang();
  const { session, phone } = useShell();
  const wins = useSignal(session.wins);
  const blurredAt = useSignal(session.blurredAt);
  const link = useSignal(session.link);
  const people = useSignal(session.people);
  const balloon = useSignal(session.balloon);
  const [start, setStart] = useState(false);
  const [menu, setMenu] = useState<{ x: number; y: number; items: MenuItem[] } | null>(null);
  const bar = useRef<HTMLElement>(null);
  const top = topWindow(wins);
  const activeId = top && top.z > blurredAt ? top.id : null;

  useEffect(() => {
    if (!start) return;
    const down = (e: PointerEvent) => !(e.target as Element).closest?.(".start, .start-button") && setStart(false);
    window.addEventListener("pointerdown", down, true);
    return () => window.removeEventListener("pointerdown", down, true);
  }, [start]);

  const winMenu = (w: Win): MenuItem[] => [
    { label: tr("Restaurar", "Restore"), off: !isMin(w) && !isMax(w), onPick: () => (isMin(w) ? session.focus(w.id) : session.toggleMax(w.id)) },
    { label: tr("Minimizar", "Minimize"), off: isMin(w), onPick: () => session.minimize(w.id) },
    { label: tr("Maximizar", "Maximize"), off: isMax(w) || "fixed" in PROGRAMS[w.p], onPick: () => session.toggleMax(w.id) },
    "-",
    { label: tr("Fechar", "Close"), bold: true, onPick: () => session.close(w.id) },
  ];
  const barMenu: MenuItem[] = [
    { label: tr("Janelas em cascata", "Cascade windows"), off: phone || !wins.length, onPick: () => session.arrangeAll("cascade") },
    { label: tr("Janelas lado a lado", "Tile windows"), off: phone || !wins.length, onPick: () => session.arrangeAll("tile") },
    { label: tr("Mostrar a área de trabalho", "Show the desktop"), onPick: () => session.minimizeAll() },
    "-",
    { label: tr("Gerenciador de Tarefas", "Task Manager"), onPick: () => session.open("tasks") },
  ];

  const status = session.kind === "solo" ? tr("Sozinho neste computador", "Alone on this computer")
    : link === "online" ? tr(`Conectado. ${people.length} na sala`, `Connected. ${people.length} in the room`)
    : link === "connecting" ? tr("Conectando…", "Connecting…") : tr("Sem conexão. Tentando voltar…", "Offline. Reconnecting…");

  return (
    <footer className="taskbar" ref={bar} onContextMenu={(e) => { e.preventDefault(); setMenu({ x: e.clientX, y: e.clientY, items: barMenu }); }}>
      {start && <StartMenu onClose={() => setStart(false)} onInvite={onInvite} />}
      <button type="button" className={`start-button${start ? " on" : ""}`} aria-expanded={start} onClick={() => { setStart(!start); play("click"); }}>
        <Icon name="logo" size={24} /><span>{tr("iniciar", "start")}</span>
      </button>
      {!phone && <button type="button" className="quick" title={tr("Mostrar a área de trabalho", "Show the desktop")} aria-label={tr("Mostrar a área de trabalho", "Show the desktop")} onClick={() => session.minimizeAll()}><Icon name="desktop" size={18} /></button>}
      <nav aria-label={tr("Janelas abertas", "Open windows")}>
        {wins.map((w) => (
          <button
            key={w.id}
            type="button"
            className={w.id === activeId ? "on" : ""}
            aria-pressed={w.id === activeId}
            title={PROGRAMS[w.p].name()}
            onClick={() => (w.id === activeId ? session.minimize(w.id) : session.focus(w.id))}
            onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); setMenu({ x: e.clientX, y: e.clientY, items: winMenu(w) }); }}
          >
            <Icon name={PROGRAMS[w.p].icon} size={18} /><span>{PROGRAMS[w.p].name()}</span>
          </button>
        ))}
      </nav>
      <div className="tray">
        {balloon && <BalloonTip key={balloon.id} balloon={balloon} onClose={() => session.balloon.set(null)} />}
        <button type="button" className={`net ${session.kind === "solo" ? "solo" : link}`} title={status} aria-label={status} onClick={() => session.open("messenger")}>
          <Icon name="network" size={18} />{session.kind !== "solo" && <b>{people.length || "·"}</b>}
        </button>
        <VolumeButton />
        <Clock />
      </div>
      {menu && <ContextMenu {...menu} onClose={() => setMenu(null)} />}
    </footer>
  );
}
