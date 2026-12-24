import { ORIGINAL, xp } from "@/art/mode";
import { SYNTH } from "@/art/own/sounds";

export type SoundName =
  | "startup" | "shutdown" | "logon" | "logoff" | "navigate" | "error" | "warning" | "ding" | "balloon"
  | "message" | "nudge" | "join" | "leave" | "boom" | "win" | "trash";

/** Os sons do XP. O que falta aqui (bomba e chamar atenção) é sintetizado. Abrir e fechar janela não fazia som. */
const FILES: Partial<Record<SoundName, string>> = {
  startup: "startup", shutdown: "shutdown", logon: "logon", logoff: "logoff", navigate: "start", error: "critical", warning: "exclamation",
  ding: "ding", balloon: "balloon", message: "notify", join: "insert", leave: "remove", win: "tada", trash: "recycle",
};

const KEY = "xp-online:volume";
/** O mesmo som não toca duas vezes neste intervalo: com muita gente, viraria uma metralhadora. */
const REST = 140;
const LONG_REST: Partial<Record<SoundName, number>> = { join: 3000, leave: 3000 };
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let volume = -1;
/** Som de ligar que o navegador ainda não deixou tocar. */
let owed = 0;
const buffers = new Map<string, Promise<AudioBuffer | null>>();
const last = new Map<SoundName, number>();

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

function load(a: AudioContext, file: string) {
  let buffer = buffers.get(file);
  if (!buffer) {
    buffer = fetch(xp(`sound/${file}.mp3`)).then((r) => r.arrayBuffer()).then((b) => a.decodeAudioData(b)).catch(() => null);
    buffers.set(file, buffer);
  }
  return buffer;
}

/** O navegador só libera som depois de um clique ou tecla. */
const allowed = () => navigator.userActivation?.hasBeenActive ?? true;

export function play(name: SoundName) {
  if (typeof window === "undefined" || getVolume() === 0) return;
  const now = performance.now();
  if (!allowed()) {
    if (name === "startup") owe();
    return;
  }
  if (now - (last.get(name) ?? -Infinity) < (LONG_REST[name] ?? REST)) return;
  last.set(name, now);
  try {
    const file = ORIGINAL ? FILES[name] : null;
    if (!file) return SYNTH[name]();
    const a = audio();
    if (!a) return;
    void load(a.ctx, file).then((buffer) => {
      // Som que demorou demais para baixar já perdeu a hora.
      if (!buffer || performance.now() - now > 2500) return;
      const src = a.ctx.createBufferSource();
      src.buffer = buffer;
      src.connect(a.out);
      src.start();
    });
  } catch {
    // Sem som é melhor que travar.
  }
}

/** Quem abre o site ainda não clicou em nada: o som de ligar sai no primeiro clique, se não demorar. */
function owe() {
  const first = !owed;
  owed = performance.now();
  if (!first) return;
  const pay = () => {
    window.removeEventListener("pointerup", pay);
    window.removeEventListener("keydown", pay);
    if (performance.now() - owed < 20_000) play("startup");
    owed = 0;
  };
  window.addEventListener("pointerup", pay);
  window.addEventListener("keydown", pay);
}
