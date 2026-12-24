import { tr } from "@/lib/i18n";

export const COLORS = ["#d8362a", "#e8730c", "#b8860b", "#3f8f1f", "#0f8f6a", "#0b84a5", "#2b5fd9", "#6a42c8", "#b03a9e", "#c2185b"];

/** Animais dos retratos. O número da lista é o que vai para o banco: só acrescente no fim. */
export const ANIMALS = [
  ["duck", "Pato", "Duck"],
  ["frog", "Sapo", "Frog"],
  ["cat", "Gato", "Cat"],
  ["fish", "Peixe", "Fish"],
  ["dog", "Cachorro", "Dog"],
  ["owl", "Coruja", "Owl"],
  ["octopus", "Polvo", "Octopus"],
  ["bee", "Abelha", "Bee"],
  ["panda", "Panda", "Panda"],
  ["fox", "Raposa", "Fox"],
  ["penguin", "Pinguim", "Penguin"],
  ["turtle", "Tartaruga", "Turtle"],
] as const;

export interface Profile {
  avatar: number;
  /** Número da sorte: é o único "nome" que existe na praça. */
  number: number;
  /** Nome escrito pela pessoa. Só aparece em sala de amigos. */
  name: string;
}

export interface Person {
  uid: string;
  n: string;
  a: number;
  c: number;
  x: number;
  y: number;
  /** Sobre o que o mouse está: "d" é a área de trabalho, "w3" é uma janela. */
  o: string;
  /** Botão apertado. */
  d: boolean;
  at: number;
}

const num = (v: unknown, fallback = 0) => (typeof v === "number" && Number.isFinite(v) ? v : fallback);

/** Dado que veio da rede: nunca confie no formato. */
export function readPerson(uid: string, raw: unknown): Person | null {
  if (typeof raw !== "object" || raw === null) return null;
  const v = raw as Record<string, unknown>;
  if (typeof v.n !== "string") return null;
  return {
    uid,
    n: v.n.slice(0, 20),
    a: Math.abs(Math.trunc(num(v.a))) % ANIMALS.length,
    c: Math.abs(Math.trunc(num(v.c))) % COLORS.length,
    x: num(v.x),
    y: num(v.y),
    o: typeof v.o === "string" ? v.o : "d",
    d: v.d === true,
    at: num(v.at),
  };
}

/** "42" vira "Pato 42"; nome escrito fica como está. */
export function displayName(n: string, avatar: number) {
  if (!/^[0-9]{1,3}$/.test(n)) return n;
  const animal = ANIMALS[avatar % ANIMALS.length] ?? ANIMALS[0];
  return `${tr(animal[1], animal[2])} ${n}`;
}

const KEY = "xp-online:me";

export function loadProfile(): Profile {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "null") as Partial<Profile> | null;
    if (v && typeof v.avatar === "number" && typeof v.number === "number") {
      return { avatar: Math.abs(Math.trunc(v.avatar)) % ANIMALS.length, number: Math.abs(Math.trunc(v.number)) % 1000, name: String(v.name ?? "").slice(0, 20) };
    }
  } catch {}
  return { avatar: Math.floor(Math.random() * ANIMALS.length), number: 1 + Math.floor(Math.random() * 998), name: "" };
}

export function saveProfile(p: Profile) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {}
}
