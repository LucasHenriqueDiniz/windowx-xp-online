"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session } from "@/sync/session";
import type { Json } from "@/sync/tree";
import { numbers, type Win } from "@/desktop/windows";

/** "Contas" deste Windows: o de todos, a sala da pessoa, só ela, ou a sala de um amigo. */
export type Where = "plaza" | "mine" | "solo" | { roomId: string };
export type SystemAction = "shutdown" | "logoff" | "standby" | "crash" | "account" | "invite";

interface Shell {
  session: Session;
  system: (action: SystemAction) => void;
  enter: (where: Where) => void;
  phone: boolean;
}

const ShellContext = createContext<Shell | null>(null);

export const ShellProvider = ({ value, children }: { value: Shell; children: ReactNode }) => <ShellContext.Provider value={value}>{children}</ShellContext.Provider>;

export function useShell() {
  const shell = useContext(ShellContext);
  if (!shell) throw new Error("useShell fora da área de trabalho");
  return shell;
}

/** Um valor do conteúdo da janela, sempre igual para todos na sala. */
export function useAppValue(win: Win, key: string): [Json, (value: Json) => void] {
  const { session } = useShell();
  const path = `app/${win.id}/${key}`;
  const [value, setValue] = useState<Json>(null);
  useEffect(() => session.shared.watch(path, setValue), [session, path]);
  return [value, (v) => { session.touch(win.id); void session.shared.patch({ [path]: v }); }];
}

/** Os números que dizem o que está aberto na janela, e como trocá-los para todos. */
export function useView(win: Win): [number[], (...v: number[]) => void] {
  const { session } = useShell();
  return [numbers(win.v), (...v) => session.edit(win.id, { v: v.length ? v.join(",") : null })];
}
