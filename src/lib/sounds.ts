/**
 * Todos os sons são sintetizados aqui, na hora. Não há arquivo de áudio no
 * projeto, então não há licença de terceiros nem peso para baixar.
 */
export type SoundName =
  | "startup" | "shutdown" | "logon" | "open" | "close" | "minimize" | "click"
  | "error" | "ding" | "message" | "nudge" | "join" | "boom" | "win" | "trash";

const KEY = "xp-online:volume";
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let volume = -1;

export function getVolume() {
  if (volume < 0) {
    const saved = Number(localStorage.getItem(KEY) ?? "0.6");
    volume = Number.isFinite(saved) ? Math.min(1, Math.max(0, saved)) : 0.6;
  }
  return volume;
}

export function setVolume(v: number) {
  volume = Math.min(1, Math.max(0, v));
  localStorage.setItem(KEY, String(volume));
  if (master && ctx) master.gain.setTargetAtTime(volume, ctx.currentTime, 0.02);
}

/** O navegador só libera som depois de um clique; por isso é criado sob demanda. */
export function audio(): { ctx: AudioContext; out: GainNode } | null {
  if (typeof AudioContext === "undefined") return null;
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = getVolume();
    const limit = ctx.createDynamicsCompressor();
    master.connect(limit).connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return { ctx, out: master! };
}

interface Note {
  f: number;
  at?: number;
  len?: number;
  vol?: number;
  type?: OscillatorType;
  to?: number;
}

function notes(list: Note[]) {
  const a = audio();
  if (!a) return;
  const t0 = a.ctx.currentTime + 0.01;
  for (const { f, at = 0, len = 0.2, vol = 0.2, type = "sine", to } of list) {
    const osc = a.ctx.createOscillator();
    const gain = a.ctx.createGain();
    const t = t0 + at;
    osc.type = type;
    osc.frequency.setValueAtTime(f, t);
    if (to) osc.frequency.exponentialRampToValueAtTime(to, t + len);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.03, len / 4));
    gain.gain.exponentialRampToValueAtTime(0.0001, t + len);
    osc.connect(gain).connect(a.out);
    osc.start(t);
    osc.stop(t + len + 0.02);
  }
}

function noise(len: number, vol: number, from: number, to: number) {
  const a = audio();
  if (!a) return;
  const buffer = a.ctx.createBuffer(1, a.ctx.sampleRate * len, a.ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = a.ctx.createBufferSource();
  const filter = a.ctx.createBiquadFilter();
  const gain = a.ctx.createGain();
  const t = a.ctx.currentTime;
  src.buffer = buffer;
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(from, t);
  filter.frequency.exponentialRampToValueAtTime(to, t + len);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + len);
  src.connect(filter).connect(gain).connect(a.out);
  src.start();
}

const chord = (freqs: number[], at: number, len: number, vol: number, type: OscillatorType = "triangle"): Note[] =>
  freqs.map((f, i) => ({ f, at: at + i * 0.035, len, vol, type }));

const SOUNDS: Record<SoundName, () => void> = {
  startup: () => notes([
    ...chord([196, 293.7, 392], 0, 1.7, 0.1), ...chord([220, 329.6, 493.9], 0.55, 1.8, 0.1),
    ...chord([261.6, 392, 587.3, 784], 1.15, 2.6, 0.11), { f: 1174.7, at: 1.5, len: 2, vol: 0.05 }, { f: 1568, at: 1.75, len: 2, vol: 0.035 },
  ]),
  shutdown: () => notes([...chord([587.3, 392, 293.7], 0, 0.9, 0.1), ...chord([392, 261.6, 196], 0.45, 1.5, 0.1)]),
  logon: () => notes([...chord([392, 493.9, 587.3], 0, 0.6, 0.09), ...chord([523.3, 659.3, 784], 0.22, 1, 0.09)]),
  open: () => notes([{ f: 520, to: 780, len: 0.09, vol: 0.06, type: "triangle" }]),
  close: () => notes([{ f: 700, to: 460, len: 0.09, vol: 0.06, type: "triangle" }]),
  minimize: () => notes([{ f: 620, to: 320, len: 0.13, vol: 0.05 }]),
  click: () => notes([{ f: 1700, len: 0.025, vol: 0.05, type: "square" }]),
  error: () => notes([{ f: 220, len: 0.5, vol: 0.17, type: "triangle" }, { f: 277.2, len: 0.5, vol: 0.11, type: "triangle" }, { f: 146.8, len: 0.6, vol: 0.12 }]),
  ding: () => notes([{ f: 988, len: 0.7, vol: 0.13 }, { f: 1976, len: 0.4, vol: 0.04 }]),
  message: () => notes([{ f: 880, len: 0.16, vol: 0.12 }, { f: 1318.5, at: 0.1, len: 0.32, vol: 0.12 }]),
  nudge: () => notes(Array.from({ length: 9 }, (_, i) => ({ f: i % 2 ? 150 : 205, at: i * 0.055, len: 0.06, vol: 0.2, type: "square" as const }))),
  join: () => notes([{ f: 659.3, len: 0.18, vol: 0.09 }, { f: 784, at: 0.09, len: 0.18, vol: 0.09 }, { f: 1046.5, at: 0.18, len: 0.4, vol: 0.09 }]),
  boom: () => { noise(0.9, 0.5, 1400, 60); notes([{ f: 120, to: 35, len: 0.7, vol: 0.35 }]); },
  win: () => notes([523.3, 659.3, 784, 1046.5, 784, 1046.5].map((f, i) => ({ f, at: i * 0.11, len: 0.28, vol: 0.13, type: "triangle" as const }))),
  trash: () => noise(0.28, 0.16, 5200, 900),
};

export function play(name: SoundName) {
  if (typeof window === "undefined" || getVolume() === 0) return;
  try {
    SOUNDS[name]();
  } catch {
    // Sem som é melhor que travar.
  }
}
