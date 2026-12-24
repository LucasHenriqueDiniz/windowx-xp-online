"use client";
import { useEffect, useRef, useState } from "react";
import { Icon, Pic } from "@/art/Icon";
import { tr, useLang } from "@/lib/i18n";
import { play } from "@/lib/sounds";

/** A bandeira e o nome. O letreiro é texto: a imagem original dele não estava no repositório. */
export function Brand({ big = false, small = false }: { big?: boolean; small?: boolean }) {
  const size = big ? 96 : small ? 48 : 66;
  return (
    <div className={`brand${big ? " big" : small ? " small" : ""}`} role="img" aria-label="Microsoft Windows XP">
      <Pic name="logo" w={size} h={Math.round(size * 0.88)} />
      <p aria-hidden><small>Microsoft<sup>®</sup></small><strong>Windows<em>xp</em></strong></p>
    </div>
  );
}

/** Tela preta de ligar. Um clique pula. */
export function Boot({ onDone }: { onDone: () => void }) {
  useLang();
  useEffect(() => {
    const timer = setTimeout(onDone, matchMedia("(prefers-reduced-motion: reduce)").matches ? 600 : 3000);
    window.addEventListener("keydown", onDone);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", onDone);
    };
  }, [onDone]);
  return (
    <div className="screen boot" onPointerDown={onDone}>
      <Brand big />
      <div className="bar"><i /></div>
      <small>{tr("Recriação de fã, sem ligação com a Microsoft", "Fan recreation, not affiliated with Microsoft")}</small>
    </div>
  );
}

/** "bem-vindo": fica na tela até a área de trabalho estar pronta. */
export function Welcome({ ready, onDone }: { ready: boolean; onDone: () => void }) {
  useLang();
  const [rested, setRested] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setRested(true), 1100);
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (ready && rested) onDone();
  }, [ready, rested, onDone]);
  return <div className="screen luna welcome"><header /><main><strong>{tr("bem-vindo", "welcome")}</strong></main><footer /></div>;
}

export function Farewell({ text, note }: { text: string; note?: string }) {
  return <div className="screen luna farewell"><header /><main><div><Brand /><p>{text}</p>{note && <small>{note}</small>}</div></main><footer /></div>;
}

function TurnOff({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  useLang();
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    box.current?.querySelector<HTMLButtonElement>("[data-first]")?.focus();
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onClose]);
  return (
    <div className="gray">
      <div className="turnoff" ref={box} role="dialog" aria-modal aria-label={title}>
        <header>{title}<Pic name="logo" w={34} h={30} /></header>
        <div>{children}</div>
        <footer><button type="button" className="btn" onClick={onClose}>{tr("Cancelar", "Cancel")}</button></footer>
      </div>
    </div>
  );
}

export function ShutdownDialog({ onPick }: { onPick: (what: "standby" | "off" | "restart" | null) => void }) {
  return (
    <TurnOff title={tr("Desligar o computador", "Turn off computer")} onClose={() => onPick(null)}>
      <button type="button" onClick={() => onPick("standby")}><Icon name="standby" size={32} />{tr("Em espera", "Stand By")}</button>
      <button type="button" data-first onClick={() => onPick("off")}><Icon name="power" size={32} />{tr("Desativar", "Turn Off")}</button>
      <button type="button" onClick={() => onPick("restart")}><Icon name="restart" size={32} />{tr("Reiniciar", "Restart")}</button>
    </TurnOff>
  );
}

export function LogoffDialog({ onPick }: { onPick: (ok: boolean) => void }) {
  return (
    <TurnOff title={tr("Fazer logoff do Windows", "Log Off Windows")} onClose={() => onPick(false)}>
      <button type="button" onClick={() => onPick(true)}><Icon name="users" size={32} />{tr("Trocar usuário", "Switch User")}</button>
      <button type="button" data-first onClick={() => onPick(true)}><Icon name="logoff" size={32} />{tr("Fazer logoff", "Log Off")}</button>
    </TurnOff>
  );
}

export function Off({ onOn }: { onOn: () => void }) {
  useLang();
  const [safe, setSafe] = useState(false);
  useEffect(() => {
    play("shutdown");
    const timer = setTimeout(() => setSafe(true), 3000);
    return () => clearTimeout(timer);
  }, []);
  if (!safe) return <Farewell text={tr("O Windows está sendo desligado…", "Windows is shutting down…")} />;
  return (
    <div className="screen safe">
      <p>{tr("Agora é seguro desligar o computador.", "It is now safe to turn off your computer.")}</p>
      <button type="button" onClick={onOn}><Icon name="power" size={32} />{tr("Ligar de novo", "Turn it back on")}</button>
    </div>
  );
}

/** Com `onDone`, um toque sai dela. Sem, é o computador de todos que caiu, e é preciso esperar. */
export function BlueScreen({ who, onDone }: { who: string; onDone?: () => void }) {
  useLang();
  const [dump, setDump] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setDump((n) => Math.min(100, n + 7)), 300);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (!onDone) return;
    window.addEventListener("keydown", onDone);
    return () => window.removeEventListener("keydown", onDone);
  }, [onDone]);
  const file = `${(who || tr("bagunça", "mess")).normalize("NFD").replace(/[^A-Za-z0-9]/g, "").toLowerCase().slice(0, 12) || "win32k"}.sys`;
  const text = tr(
`Foi detectado um problema e o Windows foi desligado para evitar danos
ao computador.

${who ? `O problema parece ter sido causado por: ${who} (${file})\n\nALGUEM_MEXEU_ONDE_NAO_DEVIA` : "MUITA_GENTE_MEXENDO_AO_MESMO_TEMPO"}

Se esta é a primeira vez que você vê esta tela de erro de parada,
reinicie o computador. Se a tela for exibida novamente, siga estas
etapas:

Verifique quem mais está usando o computador. Se for uma instalação
nova, pergunte aos seus amigos o que eles fizeram.

Se o problema continuar, desative ou remova qualquer amigo
recém-instalado.

Informações técnicas:

*** STOP: 0x000000D1 (0x0000000C,0x00000002,0x00000000,0xF86B5A89)

***    ${file} - Address F86B5A89 base at F86B5000, DateStamp 3dd991eb

Iniciando despejo de memória física
${dump < 100 ? `Despejando memória física para o disco: ${dump}` : "Despejo de memória física concluído.\nO computador vai reiniciar."}`,
`A problem has been detected and Windows has been shut down to prevent
damage to your computer.

${who ? `The problem seems to be caused by: ${who} (${file})\n\nSOMEONE_TOUCHED_WHAT_THEY_SHOULD_NOT` : "TOO_MANY_PEOPLE_AT_THE_SAME_TIME"}

If this is the first time you've seen this Stop error screen,
restart your computer. If this screen appears again, follow
these steps:

Check who else is using the computer. If this is a new installation,
ask your friends what they did.

If problems continue, disable or remove any newly installed friends.

Technical information:

*** STOP: 0x000000D1 (0x0000000C,0x00000002,0x00000000,0xF86B5A89)

***    ${file} - Address F86B5A89 base at F86B5000, DateStamp 3dd991eb

Beginning dump of physical memory
${dump < 100 ? `Dumping physical memory to disk: ${dump}` : "Physical memory dump complete.\nThe computer will restart."}`);
  return <div className="screen blue" onPointerDown={onDone}><pre>{innerWidth < 700 ? text.replace(/(?<![\n.:!])\n(?!\n)/g, " ") : text}</pre></div>;
}

/** Proteção de tela: fitas de luz que quicam nas bordas. */
export function Screensaver({ onDone }: { onDone: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const g = canvas.getContext("2d")!;
    const fit = () => { canvas.width = innerWidth; canvas.height = innerHeight; };
    fit();
    window.addEventListener("resize", fit);
    const shapes = [0, 1].map((k) => ({ hue: k * 160, pts: Array.from({ length: 4 }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, vx: 2 + Math.random() * 3, vy: 2 + Math.random() * 3 })) }));
    let frame = 0;
    const draw = () => {
      g.fillStyle = "rgba(0,0,0,.055)";
      g.fillRect(0, 0, canvas.width, canvas.height);
      for (const s of shapes) {
        s.hue += 0.35;
        g.strokeStyle = `hsl(${s.hue} 95% 62%)`;
        g.lineWidth = 1.6;
        g.beginPath();
        for (const p of s.pts) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0 || p.x > canvas.width) p.vx = -Math.sign(p.x) * Math.abs(p.vx) || p.vx;
          if (p.y < 0 || p.y > canvas.height) p.vy = -Math.sign(p.y) * Math.abs(p.vy) || p.vy;
          g.lineTo(p.x, p.y);
        }
        g.closePath();
        g.stroke();
      }
      frame = requestAnimationFrame(draw);
    };
    draw();
    const since = performance.now();
    const wake = () => performance.now() - since > 700 && onDone();
    const events = ["pointermove", "pointerdown", "keydown"] as const;
    events.forEach((e) => window.addEventListener(e, wake));
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", fit);
      events.forEach((e) => window.removeEventListener(e, wake));
    };
  }, [onDone]);
  return <canvas ref={ref} className="screen saver" />;
}
