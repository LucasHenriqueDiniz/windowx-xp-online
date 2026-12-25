"use client";
import { useEffect, useRef, useState } from "react";
import { Avatar } from "@/art/Avatar";
import { Icon } from "@/art/Icon";
import { iconOf, titleOf, type Win } from "@/desktop/windows";
import { tr, useLang } from "@/lib/i18n";
import { useSignal } from "@/lib/signal";
import { useShell, useView } from "@/shell/context";
import { MenuBar } from "@/shell/Menu";
import { displayName } from "@/sync/people";

function Performance() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [busy, setBusy] = useState(0);
  useEffect(() => {
    const el = ref.current!, g = el.getContext("2d")!;
    const past: number[] = [];
    let frames = 0, last = performance.now(), frame = 0, shift = 0;
    const loop = (t: number) => {
      frames++;
      if (t - last > 500) {
        // Quanto falta para 60 quadros por segundo: é o mais perto de "uso da CPU" que uma página enxerga.
        const load = Math.max(0.02, Math.min(1, 1 - (frames * 1000) / (t - last) / 60));
        frames = 0;
        last = t;
        setBusy(Math.round(load * 100));
        past.push(load);
        if (past.length > 80) past.shift();
        shift = (shift + 3) % 12;
        g.fillStyle = "#000";
        g.fillRect(0, 0, el.width, el.height);
        g.fillStyle = "#008040";
        for (let x = 12 - shift; x < el.width; x += 12) g.fillRect(x, 0, 1, el.height);
        for (let y = 11; y < el.height; y += 12) g.fillRect(0, y, el.width, 1);
        g.strokeStyle = "#0f0";
        g.beginPath();
        past.forEach((v, i) => g.lineTo(el.width - (past.length - i) * 3 + 0.5, el.height - 2 - v * (el.height - 6)));
        g.stroke();
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <div className="perf">
      <fieldset className="meter"><legend>{tr("Uso da CPU", "CPU Usage")}</legend><div><i style={{ height: `${busy}%` }} /></div><b>{busy}%</b></fieldset>
      <fieldset><legend>{tr("Histórico de uso da CPU", "CPU Usage History")}</legend><canvas ref={ref} width="260" height="96" /></fieldset>
    </div>
  );
}

const SYSTEM = ["System", "smss.exe", "csrss.exe", "winlogon.exe", "services.exe", "lsass.exe", "svchost.exe", "explorer.exe"];
const EXE: Record<string, string> = { computer: "explorer.exe", notepad: "notepad.exe", paint: "mspaint.exe", calc: "calc.exe", mines: "winmine.exe", browser: "iexplore.exe", messenger: "msmsgs.exe", player: "wmplayer.exe", display: "rundll32.exe", tasks: "taskmgr.exe", cmd: "cmd.exe", run: "explorer.exe", restore: "rstrui.exe", about: "winver.exe", error: "dwwin.exe" };

export default function Tasks({ win }: { win: Win }) {
  useLang();
  const { session, system } = useShell();
  const wins = useSignal(session.wins);
  const people = useSignal(session.people);
  const [v, show] = useView(win);
  const tab = v[0] ?? 0;
  const [picked, setPicked] = useState<string | null>(null);
  const TABS = [tr("Aplicativos", "Applications"), tr("Processos", "Processes"), tr("Desempenho", "Performance"), tr("Usuários", "Users")];
  const user = (uid: string) => session.nameOf(uid);
  const row = (id: string, cells: React.ReactNode[], onOpen?: () => void) => (
    <button key={id} type="button" className={picked === id ? "on" : ""} onClick={() => setPicked(id)} onDoubleClick={onOpen}>{cells.map((c, i) => <span key={i}>{c}</span>)}</button>
  );
  // Matar um processo do sistema derruba o Windows. Como no de verdade.
  const end = () => { if (picked && SYSTEM.includes(picked)) system("crash"); else if (picked) session.close(picked); setPicked(null); };

  return (
    <div className="tasks">
      <MenuBar menus={[
        [tr("Arquivo", "File"), [{ label: tr("Nova tarefa (executar…)", "New Task (Run…)"), onPick: () => session.open("run") }, "-", { label: tr("Sair do Gerenciador de tarefas", "Exit Task Manager"), onPick: () => session.close(win.id) }]],
        [tr("Janelas", "Windows"), [{ label: tr("Lado a lado", "Tile"), onPick: () => session.arrangeAll("tile") }, { label: tr("Em cascata", "Cascade"), onPick: () => session.arrangeAll("cascade") }, { label: tr("Minimizar", "Minimize"), onPick: () => session.minimizeAll() }]],
        [tr("Desligar", "Shut Down"), [{ label: tr("Em espera", "Stand By"), onPick: () => system("standby") }, { label: tr("Desativar", "Turn Off"), onPick: () => system("shutdown") }, { label: tr("Reiniciar", "Restart"), onPick: () => system("shutdown") }, { label: tr("Fazer logoff", "Log Off"), onPick: () => system("logoff") }]],
      ]} />
      <div className="props">
        <div className="tabs" role="tablist">{TABS.map((t, i) => <button key={t} type="button" role="tab" aria-selected={tab === i} onClick={() => { show(i); setPicked(null); }}>{t}</button>)}</div>
        <div className="sheet" role="tabpanel">
          {tab === 2 ? <Performance /> : <>
            <div className={`grid g${tab}`}>
              <div className="head">{(tab === 0 ? [tr("Tarefa", "Task"), "Status"] : tab === 1 ? [tr("Nome da imagem", "Image Name"), tr("Nome de usuário", "User Name"), "CPU"] : [tr("Usuário", "User"), "Status"]).map((h) => <span key={h}>{h}</span>)}</div>
              <div className="rows">
                {tab === 0 && wins.map((w) => row(w.id, [<><Icon name={iconOf(w)} size={16} />{titleOf(w)}</>, tr("Em execução", "Running")], () => session.focus(w.id)))}
                {tab === 1 && <>{wins.map((w) => row(w.id, [EXE[w.p], user(w.by), "00"], () => session.focus(w.id)))}{SYSTEM.map((p) => row(p, [p, "SYSTEM", "00"]))}{row("idle", [tr("Tempo ocioso do sistema", "System Idle Process"), "SYSTEM", "99"])}</>}
                {tab === 3 && people.map((p) => row(p.uid, [<><Avatar a={p.a} size={16} />{displayName(p.n, p.a)}</>, tr("Ativo", "Active")]))}
              </div>
            </div>
            <div className="actions">
              {tab === 3 ? <button type="button" className="btn" onClick={() => session.open("messenger")}>{tr("Enviar mensagem…", "Send Message…")}</button> : <>
                <button type="button" className="btn" disabled={!picked || picked === "idle"} onClick={end}>{tab === 0 ? tr("Finalizar tarefa", "End Task") : tr("Finalizar processo", "End Process")}</button>
                {tab === 0 && <button type="button" className="btn" disabled={!picked} onClick={() => picked && session.focus(picked)}>{tr("Alternar para", "Switch To")}</button>}
                {tab === 0 && <button type="button" className="btn" onClick={() => session.open("run")}>{tr("Nova tarefa…", "New Task…")}</button>}
              </>}
            </div>
          </>}
        </div>
      </div>
      <div className="status"><span>{tr("Processos", "Processes")}: {wins.length + SYSTEM.length + 1}</span><span>{tr("Usuários", "Users")}: {Math.max(1, people.length)}</span></div>
    </div>
  );
}
