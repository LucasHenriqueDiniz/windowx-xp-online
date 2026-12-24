"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { tr } from "@/lib/i18n";
import { audio } from "@/lib/sounds";
import { hz, STEPS, TUNES } from "./tunes";

class Deck {
  private a = audio();
  readonly analyser = this.a?.ctx.createAnalyser() ?? null;
  private gain = this.a?.ctx.createGain() ?? null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private step = 0;
  private next = 0;

  constructor(private track: number, private onEnd: () => void) {
    if (!this.a || !this.analyser || !this.gain) return;
    this.analyser.fftSize = 128;
    this.analyser.smoothingTimeConstant = 0.78;
    this.gain.gain.value = 0.5;
    this.gain.connect(this.analyser).connect(this.a.out);
    this.next = this.a.ctx.currentTime + 0.08;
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
    const tune = TUNES[this.track], beat = 60 / tune.bpm / 2;
    while (this.next < this.a!.ctx.currentTime + 0.25) {
      if (this.step >= STEPS * 4) {
        this.stop();
        return this.onEnd();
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

export default function Player() {
  const [track, setTrack] = useState(0);
  const [on, setOn] = useState(false);
  const deck = useRef<Deck | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  const playTrack = useCallback(function start(i: number) {
    deck.current?.stop();
    const n = (i + TUNES.length) % TUNES.length;
    setTrack(n);
    setOn(true);
    deck.current = new Deck(n, () => start(n + 1));
  }, []);
  const stop = () => { deck.current?.stop(); deck.current = null; setOn(false); };
  useEffect(() => () => deck.current?.stop(), []);

  useEffect(() => {
    const el = canvas.current, g = el?.getContext("2d");
    if (!el || !g) return;
    const peaks = Array(24).fill(0) as number[];
    let frame = 0;
    const draw = () => {
      const analyser = deck.current?.analyser;
      const data = new Uint8Array(analyser?.frequencyBinCount ?? 64);
      analyser?.getByteFrequencyData(data);
      g.fillStyle = "#05070f";
      g.fillRect(0, 0, el.width, el.height);
      const w = el.width / 24;
      for (let i = 0; i < 24; i++) {
        const v = (data[Math.floor(1 + i * 1.400)] / 255) * (el.height - 8);
        peaks[i] = Math.max(v, peaks[i] - 0.9);
        const color = g.createLinearGradient(0, el.height, 0, 0);
        color.addColorStop(0, "#22d14c"); color.addColorStop(0.6, "#f5e13a"); color.addColorStop(1, "#ff4a2c");
        g.fillStyle = color;
        g.fillRect(i * w + 1, el.height - v, w - 2, v);
        g.fillStyle = "#cfe3ff";
        g.fillRect(i * w + 1, el.height - peaks[i] - 3, w - 2, 2);
      }
      if (on || peaks.some((p) => p > 0.5)) frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [on]);

  return (
    <div className="player">
      <canvas ref={canvas} width="300" height="96" aria-hidden />
      <p className="now">{on ? tr("Tocando: ", "Playing: ") : ""}{tr(...TUNES[track].name)}</p>
      <div className="deck">
        <button type="button" aria-label={tr("Anterior", "Previous")} onClick={() => playTrack(track - 1)}>⏮</button>
        <button type="button" className="big" aria-label={on ? tr("Parar", "Stop") : tr("Tocar", "Play")} onClick={() => (on ? stop() : playTrack(track))}>{on ? "■" : "▶"}</button>
        <button type="button" aria-label={tr("Próxima", "Next")} onClick={() => playTrack(track + 1)}>⏭</button>
      </div>
      <ol>{TUNES.map((t, i) => <li key={t.bpm}><button type="button" className={i === track ? "on" : ""} onClick={() => playTrack(i)}>{i + 1}. {tr(...t.name)}</button></li>)}</ol>
    </div>
  );
}
