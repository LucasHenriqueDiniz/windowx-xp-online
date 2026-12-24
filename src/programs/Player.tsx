"use client";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/art/Icon";
import type { Win } from "@/desktop/windows";
import { tr, useLang } from "@/lib/i18n";
import { audio } from "@/lib/sounds";
import { useShell, useView } from "@/shell/context";
import { MenuBar } from "@/shell/Menu";
import { hz, lasts, LENGTH, needle, STEPS, TUNES } from "./tunes";

class Deck {
  private a = audio();
  readonly analyser = this.a?.ctx.createAnalyser() ?? null;
  private gain = this.a?.ctx.createGain() ?? null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private next = 0;
  private track = 0;
  private step = 0;
  private inTime = false;

  /** `where` diz em que ponto da música os outros estão agora. */
  constructor(private where: () => { track: number; step: number; wait: number }) {
    if (!this.a || !this.analyser || !this.gain) return;
    this.analyser.fftSize = 128;
    this.analyser.smoothingTimeConstant = 0.78;
    this.gain.gain.value = 0.5;
    this.gain.connect(this.analyser).connect(this.a.out);
    this.timer = setInterval(() => this.fill(), 60);
  }

  private note(f: number, at: number, len: number, vol: number, type: OscillatorType) {
    const { ctx } = this.a!;
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = type;
    osc.frequency.value = f;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(vol, at + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, at + len);
    osc.connect(g).connect(this.gain!);
    osc.start(at);
    osc.stop(at + len + 0.02);
  }

  /** Agenda um pouco à frente, para a música não engasgar com a página. */
  private fill() {
    // Antes do primeiro clique o navegador não deixa tocar, e o relógio do som fica parado: acerta quando ele andar.
    if (this.a!.ctx.state !== "running") return void (this.inTime = false);
    if (!this.inTime) {
      const { track, step, wait } = this.where();
      Object.assign(this, { track, step, next: this.a!.ctx.currentTime + wait, inTime: true });
    }
    const tune = TUNES[this.track], beat = 60 / tune.bpm / 2;
    while (this.next < this.a!.ctx.currentTime + 0.25) {
      if (this.step >= LENGTH) {
        this.track = (this.track + 1) % TUNES.length;
        this.step = 0;
        return;
      }
      const i = this.step % STEPS, round = Math.floor(this.step / STEPS);
      if (tune.lead[i] && round !== 2) this.note(hz(tune.lead[i] + (round === 3 ? 12 : 0)), this.next, beat * 1.700, tune.wave === "square" ? 0.09 : 0.2, tune.wave);
      if (tune.bass[i]) this.note(hz(tune.bass[i]), this.next, beat * 1.400, 0.24, "triangle");
      if (i % 8 === 0) tune.chords[i / 8].forEach((n) => this.note(hz(n), this.next, beat * 7, 0.055, "sine"));
      if (round > 0 && i % 4 === 2) this.note(5200, this.next, 0.03, 0.03, "square");
      this.step++;
      this.next += beat;
    }
  }

  stop() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    if (this.a && this.gain) {
      const { gain } = this;
      gain.gain.setTargetAtTime(0, this.a.ctx.currentTime, 0.03);
      setTimeout(() => gain.disconnect(), 300);
    }
  }
}

export default function Player({ win }: { win: Win }) {
  useLang();
  const { session } = useShell();
  // v = faixa, e a hora em que alguém apertou Tocar. Sem a hora, está parado.
  const [[first = 0, since], show] = useView(win);
  const [now, setNow] = useState(0);
  const deck = useRef<Deck | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const on = since !== undefined;
  const from = TUNES[first] ? first : 0;
  const track = on && now ? needle(from, (now - since) / 1000).track : from;

  const toggle = (i: number) => show((i + TUNES.length) % TUNES.length, Math.round(session.shared.now()));

  // Todos ouvem o mesmo trecho: a conta sai da hora do servidor.
  useEffect(() => {
    if (since === undefined) return;
    deck.current = new Deck(() => needle(from, (session.shared.now() - since) / 1000));
    const clock = setInterval(() => setNow(session.shared.now()), 500);
    return () => {
      clearInterval(clock);
      deck.current?.stop();
      deck.current = null;
    };
  }, [from, since, session]);

  useEffect(() => {
    const el = canvas.current, g = el?.getContext("2d");
    if (!el || !g) return;
    const bars = 40, peaks = Array(bars).fill(0) as number[];
    let frame = 0;
    const draw = () => {
      const analyser = deck.current?.analyser;
      const data = new Uint8Array(analyser?.frequencyBinCount ?? 64);
      analyser?.getByteFrequencyData(data);
      g.fillStyle = "#000";
      g.fillRect(0, 0, el.width, el.height);
      const w = el.width / bars;
      for (let i = 0; i < bars; i++) {
        const v = (data[Math.floor(1 + i * 0.9)] / 255) * (el.height - 12);
        peaks[i] = Math.max(v, peaks[i] - 1.200);
        g.fillStyle = "#1fd655";
        g.fillRect(i * w + 1, el.height - v, w - 2, v);
        g.fillStyle = "#9fd0ff";
        g.fillRect(i * w + 1, el.height - peaks[i] - 3, w - 2, 2);
      }
      if (on || peaks.some((p) => p > 0.5)) frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [on]);

  return (
    <div className="player">
      <MenuBar menus={[
        [tr("Arquivo", "File"), [{ label: tr("Fechar", "Close"), onPick: () => session.close(win.id) }]],
        [tr("Executar", "Play"), [{ label: on ? tr("Parar", "Stop") : tr("Executar", "Play"), onPick: () => (on ? show(track) : toggle(track)) }, "-", { label: tr("Anterior", "Previous"), onPick: () => toggle(track - 1) }, { label: tr("Próxima", "Next"), onPick: () => toggle(track + 1) }]],
        [tr("Ajuda", "Help"), [{ label: tr("Sobre o Windows Media Player", "About Windows Media Player"), onPick: () => session.open("about") }]],
      ]} />
      <div className="show">
        <div className="stage"><p>{tr(...TUNES[track].name)}</p><canvas ref={canvas} width="320" height="200" aria-hidden /><small>{on ? tr("Tocando para todos neste computador", "Playing for everyone on this computer") : tr("Pronto", "Ready")}</small></div>
        <ol>{TUNES.map((t, i) => <li key={t.bpm}><button type="button" className={i === track ? "on" : ""} onClick={() => toggle(i)}><Icon name="music" size={16} /><span>{tr(...t.name)}</span><time>{lasts(t)}</time></button></li>)}</ol>
      </div>
      <div className="deck">
        <button type="button" className={`big${on ? " stop" : ""}`} aria-label={on ? tr("Parar", "Stop") : tr("Executar", "Play")} onClick={() => (on ? show(track) : toggle(track))}><i /></button>
        <button type="button" className="prev" aria-label={tr("Anterior", "Previous")} onClick={() => toggle(track - 1)}><i /></button>
        <button type="button" className="next" aria-label={tr("Próxima", "Next")} onClick={() => toggle(track + 1)}><i /></button>
      </div>
    </div>
  );
}
