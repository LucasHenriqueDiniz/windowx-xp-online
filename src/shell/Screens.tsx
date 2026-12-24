"use client";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/art/Sprite";
import { tr, useLang } from "@/lib/i18n";
import { play } from "@/lib/sounds";

export function Brand({ big = false }: { big?: boolean }) {
  return <div className={`brand${big ? " big" : ""}`}><Icon name="logo" size={big ? 92 : 56} /><strong>XP <em>Online</em></strong></div>;
}

/** Tela preta de ligar. Um clique pula. */
export function Boot({ onDone }: { onDone: () => void }) {
  useLang();
  useEffect(() => {
    const timer = setTimeout(onDone, matchMedia("(prefers-reduced-motion: reduce)").matches ? 600 : 2600);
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
      <small>{tr("Toque para pular", "Tap to skip")}</small>
    </div>
  );
}

export function ShutdownDialog({ onPick }: { onPick: (what: "standby" | "off" | "restart" | null) => void }) {
  useLang();
  const first = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    first.current?.focus();
    const key = (e: KeyboardEvent) => e.key === "Escape" && onPick(null);
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onPick]);
  return (
    <div className="gray" onPointerDown={(e) => e.target === e.currentTarget && onPick(null)}>
      <div className="turnoff" role="dialog" aria-modal aria-label={tr("Desligar o computador", "Turn off computer")}>
        <header>{tr("Desligar o computador", "Turn off computer")}<Icon name="logo" size={30} /></header>
        <div>
          <button type="button" onClick={() => onPick("standby")}><Icon name="sleep" size={44} />{tr("Em espera", "Stand By")}</button>
          <button type="button" ref={first} onClick={() => onPick("off")}><Icon name="power" size={44} />{tr("Desligar", "Turn Off")}</button>
          <button type="button" onClick={() => onPick("restart")}><Icon name="restart" size={44} />{tr("Reiniciar", "Restart")}</button>
        </div>
        <footer><button type="button" className="btn" onClick={() => onPick(null)}>{tr("Cancelar", "Cancel")}</button></footer>
      </div>
    </div>
  );
}

export function Off({ restart, onOn }: { restart: boolean; onOn: () => void }) {
  useLang();
  const [safe, setSafe] = useState(false);
  useEffect(() => {
    play("shutdown");
    const timer = setTimeout(() => (restart ? onOn() : setSafe(true)), 2300);
    return () => clearTimeout(timer);
  }, [restart, onOn]);
  if (safe) {
    return (
      <div className="screen safe">
        <p>{tr("Agora é seguro desligar o computador.", "It is now safe to turn off your computer.")}</p>
        <button type="button" onClick={onOn}><Icon name="power" size={40} />{tr("Ligar de novo", "Turn it back on")}</button>
      </div>
    );
  }
  return <div className="screen welcome"><Brand /><p>{restart ? tr("Reiniciando…", "Restarting…") : tr("Desligando…", "Shutting down…")}</p></div>;
}

export function BlueScreen({ onDone }: { onDone: () => void }) {
  useLang();
  useEffect(() => {
    play("error");
    window.addEventListener("keydown", onDone);
    return () => window.removeEventListener("keydown", onDone);
  }, [onDone]);
  return (
    <div className="screen blue" onPointerDown={onDone}>
      <pre>{tr(
`Um problema foi encontrado e a graça acabou por aqui.

O_USUARIO_PEDIU_PARA_TRAVAR

Se esta é a primeira vez que você vê esta tela, parabéns:
você achou uma surpresa. Se já viu antes, você tem saudade
de verdade.

Verifique se você salvou o trabalho da escola no disquete.

Informações técnicas:

*** STOP: 0x000000XP (0xSAUDADE, 0x00002002, 0xCAFE, 0xBOLO)

Pressione qualquer tecla para voltar`,
`A problem has been detected and the fun has been shut down.

THE_USER_ASKED_FOR_A_CRASH

If this is the first time you've seen this screen, congrats:
you found a surprise. If you have seen it before, you really
do miss those days.

Check that you saved your homework to the floppy disk.

Technical information:

*** STOP: 0x000000XP (0xNOSTALGIA, 0x00002002, 0xCAFE, 0xCAKE)

Press any key to go back`)}</pre>
    </div>
  );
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
