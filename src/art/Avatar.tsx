import type { ReactElement } from "react";
import { ANIMALS } from "@/sync/people";

/** Retratos de usuário: um animal por conta, desenhados para este projeto. */
const eyes = (x1: number, x2: number, y: number, r = 2.4) => (
  <g fill="#20242e">
    <circle cx={x1} cy={y} r={r} /><circle cx={x2} cy={y} r={r} />
    <circle cx={x1 - 0.8} cy={y - 0.9} r={r * 0.36} fill="#fff" /><circle cx={x2 - 0.8} cy={y - 0.9} r={r * 0.36} fill="#fff" />
  </g>
);

const FACE: Record<(typeof ANIMALS)[number][0], [string, string, ReactElement]> = {
  duck: ["#8fd3ff", "#2f86d6", <><path d="M8 48c0-12 6-17 16-17s16 5 16 17z" fill="#ffd23c" /><circle cx="24" cy="21" r="13" fill="#ffdf57" /><path d="M20 8c1-4 6-4 5 0 3-2 5 1 1 3z" fill="#ffd23c" />{eyes(19, 29, 19)}<path d="M16 25c4-3 12-3 16 0-1 5-15 5-16 0z" fill="#f58a1f" stroke="#c4610b" /></>],
  frog: ["#d6f29b", "#6fae2c", <><ellipse cx="24" cy="31" rx="18" ry="15" fill="#5fbf3a" /><circle cx="14" cy="16" r="7" fill="#5fbf3a" /><circle cx="34" cy="16" r="7" fill="#5fbf3a" /><circle cx="14" cy="15.500" r="4.800" fill="#fff" /><circle cx="34" cy="15.500" r="4.800" fill="#fff" />{eyes(14, 34, 16, 2.800)}<path d="M12 31c6 7 18 7 24 0" fill="none" stroke="#1f6a16" strokeWidth="2.200" strokeLinecap="round" /><circle cx="11" cy="31" r="2.500" fill="#ff9d9d" opacity=".7" /><circle cx="37" cy="31" r="2.500" fill="#ff9d9d" opacity=".7" /></>],
  cat: ["#ffe0b0", "#e08a3c", <><path d="M10 20 9 6l10 7M38 20l1-14-10 7" fill="#f2a350" stroke="#c4741f" /><ellipse cx="24" cy="26" rx="16" ry="14" fill="#f7b061" /><path d="M20 12l1 6M24 11.500V18M28 12l-1 6" stroke="#c4741f" strokeWidth="2" strokeLinecap="round" />{eyes(17, 31, 25, 2.800)}<path d="m22 30 2 2 2-2z" fill="#d6505a" /><path d="M24 32c-1 3-5 3-6 1M24 32c1 3 5 3 6 1M4 27l9 1M4 32l9-1M44 27l-9 1M44 32l-9-1" fill="none" stroke="#7a4715" strokeLinecap="round" /></>],
  fish: ["#7fe3e6", "#0f7f9d", <><path d="M35 24 46 13c1 7 1 15 0 22z" fill="#f2611f" /><ellipse cx="22" cy="24" rx="18" ry="12.500" fill="#ff8130" /><path d="M17 12c-3 7-3 17 0 24l5 .5c-3-8-3-17 0-25zM30 13.500c-2 6-2 15 0 21l3-1.500c-2-5-2-13 0-18z" fill="#fff" />{eyes(11, 11, 21, 2.800)}<path d="M5 28c2 2 5 2 7 0" fill="none" stroke="#a33a08" strokeWidth="1.800" strokeLinecap="round" /><circle cx="6" cy="10" r="2" fill="#fff" opacity=".7" /><circle cx="11" cy="5" r="1.400" fill="#fff" opacity=".7" /></>],
  dog: ["#d5e3f7", "#6786b8", <><path d="M10 14c-8 2-8 20-2 24 4-2 6-10 6-18zM38 14c8 2 8 20 2 24-4-2-6-10-6-18z" fill="#7a4a24" /><ellipse cx="24" cy="24" rx="14.500" ry="15.500" fill="#c98a4b" /><ellipse cx="24" cy="31" rx="9" ry="7.500" fill="#f4dcc0" />{eyes(18, 30, 21, 2.600)}<ellipse cx="24" cy="27.500" rx="3.400" ry="2.400" fill="#2a1a10" /><path d="M24 30v3M20 34c2 2 6 2 8 0" fill="none" stroke="#2a1a10" strokeWidth="1.600" strokeLinecap="round" /><path d="M22 35.500h5v3c0 3-5 3-5 0z" fill="#ff7a8a" /></>],
  owl: ["#3d4b8f", "#1a2150", <><path d="M8 48c-3-22 2-38 16-38s19 16 16 38z" fill="#8a5f3a" /><path d="m10 8 7 6h14l7-6-1 12H11z" fill="#8a5f3a" /><circle cx="16.500" cy="21" r="7" fill="#ffe9b0" /><circle cx="31.500" cy="21" r="7" fill="#ffe9b0" />{eyes(16.500, 31.500, 21, 3.600)}<path d="m24 24-3 3 3 5 3-5z" fill="#f5a623" /><path d="M16 36c2 2 4 2 5 0M27 36c2 2 4 2 5 0M21 42c2 2 4 2 6 0" fill="none" stroke="#e2c08f" strokeWidth="1.800" strokeLinecap="round" /></>],
  octopus: ["#bfe7ff", "#3c86c9", <><path d="M7 30c-3 6-4 14 1 14 4 0 2-6 5-7 2 6 1 9 6 9 4 0 1-6 5-6s1 6 5 6c5 0 4-3 6-9 3 1 1 7 5 7 5 0 4-8 1-14z" fill="#c9459a" /><ellipse cx="24" cy="21" rx="17" ry="16" fill="#e064b4" /><ellipse cx="17" cy="12" rx="5" ry="3" fill="#fff" opacity=".4" />{eyes(18, 30, 22, 3)}<path d="M21 28c2 2 4 2 6 0" fill="none" stroke="#7a1f5a" strokeWidth="2" strokeLinecap="round" /></>],
  bee: ["#fff2b0", "#f0a92a", <><ellipse cx="14" cy="15" rx="9" ry="6" fill="#fff" opacity=".85" transform="rotate(30 14 15)" /><ellipse cx="34" cy="15" rx="9" ry="6" fill="#fff" opacity=".85" transform="rotate(-30 34 15)" /><ellipse cx="24" cy="28" rx="15" ry="13" fill="#ffcf2e" /><path d="M11.500 34c8 4 17 4 25 0l-3 5c-6 2.500-13 2.500-19 0zM9.500 27.500c9 3 20 3 29 0v3.500c-9 3.500-20 3.500-29 0z" fill="#33260a" />{eyes(18.500, 29.500, 22.500, 2.600)}<path d="M19 15c-1-5-4-7-6-7M29 15c1-5 4-7 6-7" fill="none" stroke="#33260a" strokeWidth="1.800" strokeLinecap="round" /></>],
  panda: ["#c9f0c0", "#4f9a48", <><circle cx="11" cy="12" r="6.500" fill="#23262f" /><circle cx="37" cy="12" r="6.500" fill="#23262f" /><ellipse cx="24" cy="26" rx="17.500" ry="16" fill="#fff" /><ellipse cx="16.500" cy="24" rx="5" ry="6" fill="#23262f" transform="rotate(25 16.500 24)" /><ellipse cx="31.500" cy="24" rx="5" ry="6" fill="#23262f" transform="rotate(-25 31.500 24)" /><circle cx="17" cy="23.500" r="1.800" fill="#fff" /><circle cx="31" cy="23.500" r="1.800" fill="#fff" /><ellipse cx="24" cy="31" rx="3" ry="2" fill="#23262f" /><path d="M20 35c2 2 6 2 8 0" fill="none" stroke="#23262f" strokeWidth="1.600" strokeLinecap="round" /></>],
  fox: ["#d2f0f4", "#3a94a8", <><path d="M8 24 7 5l13 9M40 24l1-19-13 9" fill="#e2611c" /><path d="M6 20c8-10 28-10 36 0-2 12-10 21-18 24C16 41 8 32 6 20z" fill="#f47a2c" /><path d="M7 23c7 0 12 4 17 13 5-9 10-13 17-13-3 10-10 18-17 21C17 41 10 33 7 23z" fill="#fff" />{eyes(17, 31, 23.500, 2.500)}<ellipse cx="24" cy="38" rx="3" ry="2.300" fill="#23262f" /></>],
  penguin: ["#eaf6ff", "#8cc0ea", <><path d="M7 48C5 22 10 6 24 6s19 16 17 42z" fill="#232c46" /><path d="M13 48c-2-16 0-27 5-29 3-1 5 1 6 3 1-2 3-4 6-3 5 2 7 13 5 29z" fill="#fff" />{eyes(18, 30, 23, 2.500)}<path d="M19 28c3-2 7-2 10 0-1 5-9 5-10 0z" fill="#ffab2e" stroke="#c4740b" /></>],
  turtle: ["#ffe7a8", "#d79a3a", <><path d="M4 34c0-13 9-21 20-21s20 8 20 21z" fill="#2f8f4a" /><path d="m17 16 7 8 7-8M24 24l-8 10M24 24l8 10M12 22l-3 12M36 22l3 12" fill="none" stroke="#1a5f2d" strokeWidth="2" /><path d="M3 34h42c0 4-3 5-6 5H9c-3 0-6-1-6-5z" fill="#c9e07a" /><circle cx="24" cy="36" r="8.500" fill="#9ccf55" />{eyes(20.500, 27.500, 34.500, 2.100)}<path d="M21 39.500c2 1.500 4 1.500 6 0" fill="none" stroke="#3c6a18" strokeWidth="1.600" strokeLinecap="round" /></>],
};

export function Avatar({ a, size = 48, className = "" }: { a: number; size?: number; className?: string }) {
  const animal = ANIMALS[a % ANIMALS.length] ?? ANIMALS[0];
  const [light, dark, face] = FACE[animal[0]];
  return (
    <span className={`avatar ${className}`} style={{ width: size, height: size, background: `radial-gradient(circle at 35% 25%, ${light}, ${dark})` }}>
      <svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden>{face}</svg>
    </span>
  );
}
