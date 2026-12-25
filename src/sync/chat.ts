import type { Json } from "./tree";
import { tr } from "@/lib/i18n";

export const CHAT_SIZE = 40;

/** Frases prontas: na praça ninguém escreve, só escolhe daqui. */
export const CANNED: Record<string, () => string> = {
  oi: () => tr("Oi! 👋", "Hi! 👋"),
  tudobem: () => tr("Tudo bem?", "How are you?"),
  sim: () => tr("Sim!", "Yes!"),
  nao: () => tr("Não!", "No!"),
  kkk: () => tr("kkkkkk", "hahaha"),
  jogar: () => tr("Bora um Campo Minado?", "Minesweeper, anyone?"),
  ajuda: () => tr("Me ajuda aqui", "Help me here"),
  boa: () => tr("Boa! 👏", "Nice one! 👏"),
  opa: () => tr("Opa, foi mal", "Oops, sorry"),
  janela: () => tr("Quem mexeu na minha janela?", "Who moved my window?"),
  saudade: () => tr("Que saudade disso", "I missed this so much"),
  tchau: () => tr("Tchau! 😢", "Bye! 😢"),
};

export interface Message {
  i: number;
  by: string;
  n: string;
  a: number;
  kind: "text" | "nudge";
  text: string;
  at: number;
}

export function readChat(raw: Json): Message[] {
  if (typeof raw !== "object" || raw === null) return [];
  const out: Message[] = [];
  // Com chaves 0, 1, 2… o Firebase devolve lista em vez de objeto; Object.entries serve para os dois.
  for (const [key, v] of Object.entries(raw)) {
    if (typeof v !== "object" || v === null) continue;
    const i = Number(key);
    if (!Number.isInteger(i) || i < 0 || i >= CHAT_SIZE) continue;
    if (typeof v.n !== "string" || typeof v.by !== "string" || typeof v.at !== "number") continue;
    const value = typeof v.v === "string" ? v.v : "";
    const text = v.k === "n" ? "" : v.k === "c" ? (Object.hasOwn(CANNED, value) ? CANNED[value]() : "") : value.slice(0, 240);
    if (v.k !== "n" && !text) continue;
    out.push({ i, by: v.by, n: v.n.slice(0, 20), a: typeof v.a === "number" ? v.a : 0, kind: v.k === "n" ? "nudge" : "text", text, at: v.at });
  }
  return out.sort((a, b) => a.at - b.at);
}

export const nextChatIndex = (messages: Message[]) => (messages.length ? (messages[messages.length - 1].i + 1) % CHAT_SIZE : 0);
