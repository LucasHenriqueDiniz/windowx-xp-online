"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Icon, Pic } from "@/art/Icon";
import { iconOf, isMin, titleOf, topWindow } from "@/desktop/windows";
import { getLang, tr, useLang } from "@/lib/i18n";
import { useSignal } from "@/lib/signal";
import { getVolume, play, setVolume } from "@/lib/sounds";
import type { Balloon } from "@/sync/session";
import { useShell } from "./context";
import { ContextMenu, type MenuItem } from "./Menu";
import { StartMenu } from "./StartMenu";
import { winMenu } from "./winMenu";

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
      <button type="button" aria-label="Volume" title="Volume" aria-expanded={open} onClick={() => setOpen(!open)}><Icon name={level ? "volume" : "mute"} size={16} /></button>
      {open && (
        <div className="pop">
          <span>Volume</span>
          <input type="range" min="0" max="1" step="0.05" value={level} aria-label="Volume" onChange={(e) => change(Number(e.target.value))} onPointerUp={() => play("ding")} />
          <label><input type="checkbox" checked={level === 0} onChange={() => change(level ? 0 : 0.6)} />{tr("Sem áudio", "Mute")}</label>
        </div>
      )}
    </div>
  );
}

function BalloonTip({ balloon, onClose }: { balloon: Balloon; onClose: () => void }) {
  useEffect(() => {
    play("balloon");
    const timer = setTimeout(onClose, 8000);
    return () => clearTimeout(timer);
  }, [onClose]);
  return (
    <div className="balloon" role="status">
      <Icon name={balloon.icon} size={16} />
      <div><strong>{balloon.title}</strong><p>{balloon.body}</p></div>
      <button type="button" aria-label={tr("Fechar aviso", "Close notice")} onClick={onClose} />
    </div>
  );
}

export function Taskbar() {
  useLang();
  const { session, phone, enter } = useShell();
  const wins = useSignal(session.wins);
  const blurredAt = useSignal(session.blurredAt);
  const link = useSignal(session.link);
  const people = useSignal(session.people);
  const balloon = useSignal(session.balloon);
  const [start, setStart] = useState(false);
  const [menu, setMenu] = useState<{ x: number; y: number; items: MenuItem[] } | null>(null);
  const top = topWindow(wins);
  // Sempre a mesma função: se mudasse a cada desenho, o aviso recomeçaria a contar e nunca sumiria.
  const quiet = useCallback(() => session.balloon.set(null), [session]);
  const activeId = top && top.z > blurredAt ? top.id : null;

  useEffect(() => {
    if (!start) return;
    const down = (e: PointerEvent) => !(e.target as Element).closest?.(".start, .start-button") && setStart(false);
    window.addEventListener("pointerdown", down, true);
    return () => window.removeEventListener("pointerdown", down, true);
  }, [start]);

  const barMenu: MenuItem[] = [
    { label: tr("Janelas em cascata", "Cascade Windows"), off: phone || !wins.length, onPick: () => session.arrangeAll("cascade") },
    { label: tr("Janelas lado a lado", "Tile Windows"), off: phone || !wins.length, onPick: () => session.arrangeAll("tile") },
    { label: tr("Mostrar área de trabalho", "Show the Desktop"), onPick: () => session.minimizeAll() },
    "-",
    { label: tr("Gerenciador de tarefas", "Task Manager"), onPick: () => session.open("tasks") },
  ];

  const solo = session.kind === "solo";
  const status = solo ? tr("Só você neste computador", "Only you on this computer")
    : link === "online" ? tr(`Conexão local\nPessoas neste computador: ${people.length}`, `Local Area Connection\nPeople on this computer: ${people.length}`)
    : link === "connecting" ? tr("Conectando…", "Connecting…") : tr("Um cabo de rede não está conectado", "A network cable is unplugged");
  const showDesktop = tr("Mostrar área de trabalho", "Show Desktop");

  return (
    <footer className="taskbar" onContextMenu={(e) => { e.preventDefault(); setMenu({ x: e.clientX, y: e.clientY, items: barMenu }); }}>
      {start && <StartMenu onClose={() => setStart(false)} />}
      <button type="button" className={`start-button${start ? " on" : ""}`} aria-expanded={start} onClick={() => setStart(!start)}>
        <Pic name="logo" w={21} h={19} /><span>{tr("iniciar", "start")}</span>
      </button>
      {!phone && (
        <div className="quick">
          <button type="button" title="Internet Explorer" aria-label="Internet Explorer" onClick={() => session.open("browser")}><Icon name="ie" size={16} /></button>
          <button type="button" title={showDesktop} aria-label={showDesktop} onClick={() => session.minimizeAll()}><Icon name="desktop" size={16} /></button>
          <button type="button" title="Windows Media Player" aria-label="Windows Media Player" onClick={() => session.open("player")}><Icon name="player" size={16} /></button>
        </div>
      )}
      <nav aria-label={tr("Janelas abertas", "Open windows")}>
        {wins.map((w) => (
          <button
            key={w.id}
            type="button"
            className={w.id === activeId ? "on" : ""}
            aria-pressed={w.id === activeId}
            title={titleOf(w)}
            onClick={() => (w.id === activeId && !isMin(w) ? session.minimize(w.id) : session.focus(w.id))}
            onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); setMenu({ x: e.clientX, y: e.clientY, items: winMenu(session, w) }); }}
          >
            <Icon name={iconOf(w)} size={16} /><span>{titleOf(w)}</span>
          </button>
        ))}
      </nav>
      <div className="tray">
        {balloon && <BalloonTip key={balloon.id} balloon={balloon} onClose={quiet} />}
        <button type="button" className={`net ${solo ? "offline" : link}`} title={status} aria-label={status} onClick={() => (solo ? enter("plaza") : session.open("computer", "7"))}>
          <Icon name="connection" size={16} />{!solo && <b>{people.length || ""}</b>}
        </button>
        <VolumeButton />
        <Clock />
      </div>
      {menu && <ContextMenu {...menu} onClose={() => setMenu(null)} />}
    </footer>
  );
}
