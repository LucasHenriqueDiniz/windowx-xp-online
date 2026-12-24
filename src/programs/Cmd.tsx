"use client";
import { useEffect, useRef, useState } from "react";
import { PROGRAMS } from "@/desktop/programs";
import type { Win } from "@/desktop/windows";
import { tr } from "@/lib/i18n";
import { useShell } from "@/shell/context";
import { displayName } from "@/sync/people";
import { programFor } from "./launch";

const PROMPT = "C:\\>";

export default function Cmd({ win }: { win: Win }) {
  const { session, system } = useShell();
  const [lines, setLines] = useState<string[]>(() => [tr("XP Online [versão 2002.12]", "XP Online [Version 2002.12]"), tr("Digite help para ver os comandos.", "Type help to see the commands."), ""]);
  const [text, setText] = useState("");
  const [green, setGreen] = useState(false);
  const past = useRef<string[]>([]);
  const at = useRef(0);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    input.current?.scrollIntoView({ block: "nearest" });
  }, [lines]);

  function run(raw: string): string[] | null {
    const [cmd = "", ...args] = raw.trim().split(/\s+/);
    const rest = raw.trim().slice(cmd.length).trim();
    switch (cmd.toLowerCase()) {
      case "": return [];
      case "help": return ["CLS  COLOR  DATE  DIR  ECHO  EXIT  SHUTDOWN", "START  TASKLIST  TREE  VER  WHOAMI", "", tr("Exemplo: start winmine", "Example: start winmine")];
      case "cls": return null;
      case "ver": return ["XP Online 1.0"];
      case "date": case "time": return [new Date().toLocaleString()];
      case "echo": return [rest];
      case "color": setGreen(!green); return [];
      case "whoami": return [displayName(session.name, session.profile.avatar)];
      case "tasklist": return session.wins.get().map((w) => `${w.p.padEnd(12)} ${w.slot.padEnd(4)} ${w.mine ? "" : tr("de todos", "shared")}`);
      case "dir": case "tree": return [tr(" Pasta de C:\\", " Directory of C:\\"), "", ...Object.values(PROGRAMS).map((p) => `12/24/2002  ${`${p.id}.exe`.padEnd(16)} ${p.name()}`)];
      case "exit": session.close(win.id); return [];
      case "shutdown": system("shutdown"); return [];
      case "start": {
        const id = programFor(rest);
        if (!id) return [tr(`Não encontrei "${args[0] ?? ""}".`, `Cannot find "${args[0] ?? ""}".`)];
        if (id === "crash" || id === "shutdown") system(id);
        else session.open(id);
        return [];
      }
      default: {
        const id = programFor(raw);
        if (id === "crash" || id === "shutdown") { system(id); return []; }
        if (id) { session.open(id); return []; }
        return [tr(`'${cmd}' não é um comando daqui. Digite help.`, `'${cmd}' is not a command here. Type help.`)];
      }
    }
  }

  return (
    <div className={`cmd${green ? " green" : ""}`} onClick={() => !getSelection()?.toString() && input.current?.focus()}>
      {lines.map((l, i) => <pre key={i}>{l || " "}</pre>)}
      <form onSubmit={(e) => {
        e.preventDefault();
        if (text.trim()) past.current.push(text);
        at.current = past.current.length;
        const out = run(text);
        setLines(out ? [...lines, PROMPT + text, ...out, ""].slice(-200) : []);
        setText("");
      }}>
        <span>{PROMPT}</span>
        <input
          ref={input} value={text} autoFocus maxLength={200} spellCheck={false} autoCapitalize="off" autoComplete="off" aria-label={tr("Comando", "Command")}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
            e.preventDefault();
            at.current = Math.min(past.current.length, Math.max(0, at.current + (e.key === "ArrowUp" ? -1 : 1)));
            setText(past.current[at.current] ?? "");
          }}
        />
      </form>
    </div>
  );
}
