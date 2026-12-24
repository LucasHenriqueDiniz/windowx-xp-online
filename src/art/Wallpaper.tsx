"use client";
import { memo, useEffect, useId, useState } from "react";
import { tr } from "@/lib/i18n";

/** Papéis de parede, desenhados para este projeto. O número da hora muda a luz da colina. */
export const WALLS: { id: string; name: () => string }[] = [
  { id: "hill", name: () => tr("Colina (muda com a hora)", "Hill (follows the clock)") },
  { id: "autumn", name: () => tr("Outono", "Autumn") },
  { id: "dunes", name: () => tr("Lua vermelha", "Red moon") },
  { id: "reef", name: () => tr("Fundo do mar", "Under the sea") },
  { id: "city", name: () => tr("Cidade à noite", "City at night") },
  { id: "blue", name: () => tr("Azul liso", "Plain blue") },
];

type Light = { sky: [string, string, string]; far: string; mid: [string, string]; near: [string, string]; cloud: string; cloudO: number; sun?: [number, number, string]; stars?: boolean };

const LIGHTS: Record<"dawn" | "day" | "dusk" | "night", Light> = {
  dawn: { sky: ["#5b8fd8", "#f7b7a3", "#ffe3b0"], far: "#8aa3a8", mid: ["#86b05a", "#5d8a43"], near: ["#6fa03c", "#3d6b25"], cloud: "#ffe9e0", cloudO: 0.9, sun: [1240, 560, "#fff3c4"] },
  day: { sky: ["#2566d4", "#5f9df0", "#cfe6fb"], far: "#7fae9a", mid: ["#a4d64a", "#6cab2a"], near: ["#86c832", "#3f8c1a"], cloud: "#ffffff", cloudO: 0.95 },
  dusk: { sky: ["#3a3f8f", "#e0707a", "#ffc27a"], far: "#6a5f86", mid: ["#7c8a3e", "#4c5f2c"], near: ["#5d7a2c", "#2c4718"], cloud: "#ffd0b5", cloudO: 0.85, sun: [360, 590, "#fff0b8"] },
  night: { sky: ["#060a24", "#132a5e", "#355a92"], far: "#22405e", mid: ["#2f5a48", "#1c3d34"], near: ["#24513a", "#0f2b20"], cloud: "#7f98c4", cloudO: 0.35, stars: true },
};

const lightFor = (hour: number) => (hour < 5 || hour >= 20 ? "night" : hour < 8 ? "dawn" : hour < 17 ? "day" : "dusk");

const STARS = Array.from({ length: 90 }, (_, i) => [(i * 397) % 1600, (i * 211) % 520, 0.7 + ((i * 7) % 10) / 7] as const);

/**
 * Nuvens em camadas próprias: assim o navegador só desliza a imagem pronta, sem
 * redesenhar o cenário a cada quadro.
 */
const CLOUDS = [[6, 14, 26, 300], [56, 8, 32, 380], [82, 31, 21, 260], [36, 33, 16, 220], [-4, 42, 14, 200]] as const;

/** Sai por um lado e volta pelo outro, sempre fora da tela, e começa no lugar desenhado. */
const drift = (x: number, w: number, seconds: number) => ({
  ["--from" as string]: `${-(x + w + 6)}vw`,
  ["--to" as string]: `${106 - x}vw`,
  animationDuration: `${seconds}s`,
  animationDelay: `${(-seconds * (x + w + 6)) / (112 + w)}s`,
});

function Clouds({ light }: { light: Light }) {
  return (
    <div className="clouds" style={{ opacity: light.cloudO }}>
      {CLOUDS.map(([x, y, w, seconds]) => (
        <svg key={x} viewBox="-190 -90 380 130" style={{ left: `${x}%`, top: `${y}%`, width: `max(${w}%, ${w * 6}px)`, ...drift(x, w, seconds) }} fill={light.cloud}>
          <g><ellipse rx="150" ry="24" /><ellipse cx="-62" cy="-20" rx="56" ry="32" /><ellipse cx="10" cy="-36" rx="66" ry="44" /><ellipse cx="78" cy="-14" rx="52" ry="29" /></g>
        </svg>
      ))}
    </div>
  );
}

function Hill({ u, hour }: { u: string; hour: number }) {
  const l = LIGHTS[lightFor(hour)];
  return (
    <>
      <defs>
        <linearGradient id={`${u}s`} x2="0" y2="1"><stop offset="0" stopColor={l.sky[0]} /><stop offset=".6" stopColor={l.sky[1]} /><stop offset="1" stopColor={l.sky[2]} /></linearGradient>
        <linearGradient id={`${u}m`} x2="0" y2="1"><stop offset="0" stopColor={l.mid[0]} /><stop offset="1" stopColor={l.mid[1]} /></linearGradient>
        <linearGradient id={`${u}n`} x2="0" y2="1"><stop offset="0" stopColor={l.near[0]} /><stop offset="1" stopColor={l.near[1]} /></linearGradient>
        <radialGradient id={`${u}g`}><stop offset="0" stopColor="#fff" stopOpacity=".28" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="1600" height="720" fill={`url(#${u}s)`} />
      {l.stars && <g fill="#fff">{STARS.map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} opacity={0.4 + (r % 1) * 0.6} />)}<circle cx="1265" cy="150" r="120" fill={`url(#${u}g)`} /><path d="M1290 100a56 56 0 1 0 26 74 46 46 0 0 1-26-74z" fill="#f4f0d8" /></g>}
      {l.sun && <><circle cx={l.sun[0]} cy={l.sun[1]} r="240" fill={`url(#${u}g)`} /><circle cx={l.sun[0]} cy={l.sun[1]} r="58" fill={l.sun[2]} /></>}
      <path d="M0 620c190-50 340-60 520-34s340 20 560-22 360-40 520-14v350H0z" fill={l.far} opacity=".75" />
      <path d="M0 700c230-120 480-150 760-96s540 50 840-30v326H0z" fill={`url(#${u}m)`} />
      <path d="M0 900V716c300-20 520 30 800 74s560 10 800-60v170z" fill={`url(#${u}n)`} />
      {!l.stars && <ellipse cx="470" cy="690" rx="430" ry="70" fill={`url(#${u}g)`} />}
      <g stroke={l.near[1]} strokeWidth="2" opacity=".35" fill="none">
        {Array.from({ length: 42 }, (_, i) => <path key={i} d={`M${(i * 131) % 1600} ${806 + ((i * 53) % 84)}q3-13 7-17`} />)}
      </g>
    </>
  );
}

const Autumn = ({ u }: { u: string }) => (
  <>
    <defs>
      <linearGradient id={`${u}s`} x2="0" y2="1"><stop offset="0" stopColor="#f6d9a0" /><stop offset="1" stopColor="#fdf3da" /></linearGradient>
      <linearGradient id={`${u}r`} x2="0" y2="1"><stop offset="0" stopColor="#d9a35e" /><stop offset="1" stopColor="#a8622c" /></linearGradient>
    </defs>
    <rect width="1600" height="900" fill={`url(#${u}s)`} /><circle cx="800" cy="350" r="150" fill="#fffbe6" opacity=".8" />
    <path d="M0 560q400-60 800-20t800-10v370H0z" fill="#c9822f" /><path d="M690 540h220l420 360H270z" fill={`url(#${u}r)`} />
    {[[-1, 250, 1], [-1, 400, 0.700], [-1, 520, 0.470], [-1, 600, 0.300], [1, 1350, 1], [1, 1200, 0.700], [1, 1080, 0.470], [1, 1000, 0.300]].map(([side, x, s], i) => (
      <g key={i} transform={`translate(${x} ${540 + 210 * s}) scale(${s})`}>
        <path d="M-22 30c10-150 6-260-6-360h44c-8 110-4 220 12 360z" fill="#5d3417" />
        {[["#d9541e", -90, -380, 130], ["#f08a24", 60, -430, 140], ["#e8b02e", -20, -500, 120], ["#c23d1a", 100 * side, -340, 100]].map(([c, cx, cy, r], j) => <circle key={j} cx={cx} cy={cy} r={r} fill={c as string} opacity=".94" />)}
      </g>
    ))}
    <g>{Array.from({ length: 60 }, (_, i) => <ellipse key={i} cx={(i * 271) % 1600} cy={600 + ((i * 97) % 290)} rx="9" ry="4.500" fill={["#d9541e", "#f0a63a", "#b8441a"][i % 3]} transform={`rotate(${(i * 47) % 180} ${(i * 271) % 1600} ${600 + ((i * 97) % 290)})`} />)}</g>
  </>
);

const Dunes = ({ u }: { u: string }) => (
  <>
    <defs>
      <linearGradient id={`${u}s`} x2="0" y2="1"><stop offset="0" stopColor="#2a0f2e" /><stop offset=".6" stopColor="#8f2f3a" /><stop offset="1" stopColor="#f0874a" /></linearGradient>
      <radialGradient id={`${u}o`} cx=".38" cy=".35"><stop offset="0" stopColor="#ffd9b0" /><stop offset=".7" stopColor="#e8654a" /><stop offset="1" stopColor="#a52f35" /></radialGradient>
    </defs>
    <rect width="1600" height="900" fill={`url(#${u}s)`} />
    <g fill="#ffe9d6">{STARS.slice(0, 50).map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y * 0.8} r={r} opacity=".7" />)}</g>
    <circle cx="1080" cy="330" r="210" fill={`url(#${u}o)`} /><g fill="#a52f35" opacity=".3"><circle cx="1010" cy="280" r="36" /><circle cx="1130" cy="390" r="52" /><circle cx="1150" cy="240" r="22" /></g>
    <path d="M0 640c260-120 420-60 620 0s520-60 980-110v370H0z" fill="#a8402f" /><path d="M0 720c300-110 520 20 760 40s520-130 840-90v230H0z" fill="#7a2630" /><path d="M0 820c360-90 620 0 900 10s460-60 700-50v120H0z" fill="#471528" />
  </>
);

const Reef = ({ u }: { u: string }) => (
  <>
    <defs><linearGradient id={`${u}s`} x2="0" y2="1"><stop offset="0" stopColor="#7fe6ee" /><stop offset=".5" stopColor="#1b8fc4" /><stop offset="1" stopColor="#0a3a78" /></linearGradient></defs>
    <rect width="1600" height="900" fill={`url(#${u}s)`} />
    <g fill="#fff" opacity=".12"><path d="M260 0h130L180 900H-80zM620 0h90l40 900H540zM980 0h160l320 900h-240z" /></g>
    <path d="M0 800c200-60 420 10 700-10s560-50 900 0v110H0z" fill="#e8cf96" />
    {[[180, "#ff6f61", 1.100], [360, "#ffb03a", 0.800], [1230, "#e05aa8", 1.200], [1450, "#ff7f3f", 0.900], [980, "#8f6ae0", 0.700]].map(([x, c, s]) => (
      <g key={x} transform={`translate(${x} 830) scale(${s})`} stroke={c as string} strokeWidth="26" strokeLinecap="round" fill="none"><path d="M0 0V-150M0-60l-60-60v-50M0-90l60-50v-60M-60-120l-40-20M60-140l36-14" /></g>
    ))}
    {[[430, 300, 1, "#ffd23c"], [560, 360, 0.700, "#ffd23c"], [900, 250, -1.200, "#ff7a3d"], [1180, 470, 0.900, "#ff5f8a"], [760, 540, -0.800, "#7fe08a"], [300, 520, 0.800, "#ff7a3d"]].map(([x, y, s, c], i) => (
      <g key={i} transform={`translate(${x} ${y}) scale(${s} ${Math.abs(s as number)})`}><path d="M-46 0-84-28v56z" fill={c as string} /><ellipse rx="54" ry="30" fill={c as string} /><path d="M-10-30q14 30 0 60l14-1q14-29 0-58z" fill="#fff" opacity=".85" /><circle cx="32" cy="-6" r="6" fill="#fff" /><circle cx="34" cy="-6" r="3.500" fill="#111" /></g>
    ))}
    <g fill="none" stroke="#fff" strokeWidth="3" opacity=".5">{Array.from({ length: 26 }, (_, i) => <circle key={i} cx={(i * 331) % 1600} cy={(i * 173) % 760} r={5 + (i % 5) * 4} />)}</g>
  </>
);

const City = ({ u }: { u: string }) => (
  <>
    <defs><linearGradient id={`${u}s`} x2="0" y2="1"><stop offset="0" stopColor="#0c1035" /><stop offset=".7" stopColor="#4a2f7a" /><stop offset="1" stopColor="#c2557e" /></linearGradient></defs>
    <rect width="1600" height="900" fill={`url(#${u}s)`} />
    <g fill="#fff">{STARS.slice(0, 60).map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y * 0.7} r={r * 0.8} opacity=".7" />)}</g><circle cx="330" cy="190" r="60" fill="#fff3d0" />
    {Array.from({ length: 26 }, (_, i) => { const h = 180 + ((i * 97) % 330), x = i * 66 - 20; return (
      <g key={i}><rect x={x} y={900 - h} width="62" height={h} fill={["#171a45", "#1f1b52", "#120f38"][i % 3]} />
        {Array.from({ length: Math.floor(h / 26) * 3 }, (_, j) => ((i * 5 + j * 7) % 4 ? null : <rect key={j} x={x + 9 + (j % 3) * 17} y={912 - h + Math.floor(j / 3) * 26} width="10" height="13" fill={j % 5 ? "#ffd76a" : "#8fe3ff"} />))}</g>); })}
  </>
);

/** Hora do relógio de quem olha; a colina clareia e escurece junto. */
function useHour() {
  const [hour, setHour] = useState(12);
  useEffect(() => {
    const tick = () => setHour(new Date().getHours());
    tick();
    const timer = setInterval(tick, 60_000);
    return () => clearInterval(timer);
  }, []);
  return hour;
}

/** Cenários sem céu de nuvens; qualquer outro nome cai na colina. */
const SCENES = { autumn: 1, dunes: 1, reef: 1, city: 1 };

export const Wallpaper = memo(function Wallpaper({ id }: { id: string }) {
  const u = `wp${useId().replace(/[^a-z0-9]/gi, "")}`;
  const hour = useHour();
  if (id === "blue") return <div className="wall" style={{ background: "linear-gradient(#3a6ea5, #2b5686)" }} />;
  const light = LIGHTS[lightFor(hour)];
  const scene = (
    <svg className="wall" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden>
      {id === "autumn" ? <Autumn u={u} /> : id === "dunes" ? <Dunes u={u} /> : id === "reef" ? <Reef u={u} /> : id === "city" ? <City u={u} /> : <Hill u={u} hour={hour} />}
    </svg>
  );
  return id in SCENES ? scene : <>{scene}<Clouds light={light} /></>;
});
