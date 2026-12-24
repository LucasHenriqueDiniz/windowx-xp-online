"use client";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/art/Sprite";
import { PROGRAMS } from "@/desktop/programs";
import { isMin } from "@/desktop/windows";
import { tr } from "@/lib/i18n";
import { useSignal } from "@/lib/signal";
import { useShell } from "@/shell/context";

function Performance() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [fps, setFps] = useState(60);
  useEffect(() => {
    const el = ref.current!, g = el.getContext("2d")!;
    const past: number[] = [];
    let frames = 0, last = performance.now(), frame = 0;
    const loop = (t: number) => {
      frames++;
      if (t - last > 500) {
        const now = Math.round((frames * 1000) / (t - last));
        frames = 0;
        last = t;
        setFps(now);
        past.push(Math.min(1, now / 60));
        if (past.length > 60) past.shift();
        g.fillStyle = "#000";
        g.fillRect(0, 0, el.width, el.height);
        g.strokeStyle = "#0a5a1e";
        g.lineWidth = 1;
        for (let x = 0; x < el.width; x += 14) { g.beginPath(); g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, el.height); g.stroke(); }
        for (let y = 0; y < el.height; y += 14) { g.beginPath(); g.moveTo(0, y + 0.5); g.lineTo(el.width, y + 0.5); g.stroke(); }
        g.strokeStyle = "#3dff5c";
        g.lineWidth = 2;
        g.beginPath();
        past.forEach((v, i) => g.lineTo(el.width - (past.length - i) * 6, el.height - 4 - v * (el.height - 12)));
        g.stroke();
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, []);
  return <div className="perf"><p>{tr("Quadros por segundo nesta tela:", "Frames per second on this screen:")} <strong>{fps}</strong></p><canvas ref={ref} width="350" height="190" /></div>;
}

export default function Tasks() {
  const { session, system } = useShell();
  const wins = useSignal(session.wins);
  const [tab, setTab] = useState<"apps" | "perf">("apps");
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <div className="tasks">
      <div className="tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === "apps"} onClick={() => setTab("apps")}>{tr("Aplicativos", "Applications")}</button>
        <button type="button" role="tab" aria-selected={tab === "perf"} onClick={() => setTab("perf")}>{tr("Desempenho", "Performance")}</button>
      </div>
      {tab === "perf" ? <Performance /> : (
        <div className="list">
          <div className="head"><span>{tr("Tarefa", "Task")}</span><span>{tr("De quem", "Whose")}</span><span>Status</span></div>
          <div className="rows">
            {wins.map((w) => (
              <button key={w.id} type="button" className={picked === w.id ? "on" : ""} onClick={() => setPicked(w.id)} onDoubleClick={() => session.focus(w.id)}>
                <span><Icon name={PROGRAMS[w.p].icon} size={16} />{PROGRAMS[w.p].name()}</span><span>{w.mine ? tr("só sua", "yours") : tr("de todos", "shared")}</span><span>{isMin(w) ? tr("minimizada", "minimized") : tr("em execução", "running")}</span>
              </button>
            ))}
            <button type="button" className={picked === "system" ? "on" : ""} onClick={() => setPicked("system")}><span><Icon name="error" size={16} />nao_encerre.sys</span><span>?</span><span>{tr("em execução", "running")}</span></button>
          </div>
          <div className="actions">
            <button type="button" className="btn" disabled={!picked} onClick={() => { if (picked === "system") system("crash"); else if (picked) session.close(picked); setPicked(null); }}>{tr("Finalizar tarefa", "End Task")}</button>
            <button type="button" className="btn" disabled={!picked || picked === "system"} onClick={() => picked && session.focus(picked)}>{tr("Alternar para", "Switch To")}</button>
          </div>
        </div>
      )}
    </div>
  );
}
