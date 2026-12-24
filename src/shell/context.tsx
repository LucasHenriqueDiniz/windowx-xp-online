"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session } from "@/sync/session";
import type { Json } from "@/sync/tree";
import type { Win } from "@/desktop/windows";

export type SystemAction = "shutdown" | "logoff" | "standby" | "crash";

interface Shell {
  session: Session;
  system: (action: SystemAction) => void;
  phone: boolean;
}

const ShellContext = createContext<Shell | null>(null);

export const ShellProvider = ({ value, children }: { value: Shell; children: ReactNode }) => <ShellContext.Provider value={value}>{children}</ShellContext.Provider>;

export function useShell() {
  const shell = useContext(ShellContext);
  if (!shell) throw new Error("useShell fora da área de trabalho");
  return shell;
}

/** Lugar onde mora o conteúdo de uma janela: na sala, se ela é dividida; aqui, se é só sua. */
export function useAppData(win: Win) {
  const { session } = useShell();
  const backend = win.mine ? session.mine : session.shared;
  const base = `app/${win.slot}`;
  return { backend, base };
}

/** Um valor do conteúdo da janela, sempre igual para todos que a dividem. */
export function useAppValue(win: Win, key: string): [Json, (value: Json) => void] {
  const { session } = useShell();
  const { backend, base } = useAppData(win);
  const path = `${base}/${key}`;
  const [value, setValue] = useState<Json>(null);
  useEffect(() => backend.watch(path, setValue), [backend, path]);
  return [value, (v) => { session.touch(win.id); void backend.patch({ [path]: v }); }];
}
