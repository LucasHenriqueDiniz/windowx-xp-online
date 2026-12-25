"use client";
import { useSyncExternalStore } from "react";

export type Lang = "pt" | "en";

const KEY = "xp-online:lang";
const listeners = new Set<() => void>();
let current: Lang | null = null;

function detect(): Lang {
  const saved = localStorage.getItem(KEY);
  if (saved === "pt" || saved === "en") return saved;
  return navigator.language.toLowerCase().startsWith("pt") ? "pt" : "en";
}

export function getLang(): Lang {
  if (typeof window === "undefined") return "pt";
  return (current ??= detect());
}

export function setLang(lang: Lang) {
  current = lang;
  localStorage.setItem(KEY, lang);
  document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";
  listeners.forEach((l) => l());
}

/** Texto nas duas línguas, escrito no lugar em que aparece. */
export const tr = (pt: string, en: string) => (getLang() === "pt" ? pt : en);

/** Faz o componente desenhar de novo quando a língua muda. */
export function useLang(): Lang {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    getLang,
    () => "pt" as Lang,
  );
}
