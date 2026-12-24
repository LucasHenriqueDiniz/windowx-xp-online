"use client";
import { useEffect, useRef, useState } from "react";
import type { Win } from "@/desktop/windows";
import { tr, useLang } from "@/lib/i18n";
import { useShell, useView } from "@/shell/context";
import { programFor } from "./launch";

/**
 * O que cada um digita só aparece na tela de quem digitou. Para os outros vai o número do
 * comando nesta lista. Só acrescente no fim.
 */
const COMMANDS = ["?", "help", "ver", "dir", "tree", "ipconfig", "ping", "whoami", "tasklist", "color", "format", "del", "start", "echo", "date", "net", "exit", "shutdown"] as const;
type Command = (typeof COMMANDS)[number];
const FULL: Partial<Record<Command, string>> = { ping: "ping www.uol.com.br", format: "format c:", del: "del system32", start: "start", echo: "echo", net: "net user", shutdown: "shutdown -s" };
const KEEP = 14;

function output(command: Command, people: number, windows: number): string[] {
  switch (command) {
    case "?": return [tr("não é reconhecido como um comando interno", "is not recognized as an internal or external command,"), tr("ou externo, um programa operável ou um arquivo em lotes.", "operable program or batch file.")];
    case "help": return ["CLS       COLOR     DATE      DEL       DIR       EXIT", "FORMAT    HELP      IPCONFIG  NET USER  PING      SHUTDOWN", "START     TASKLIST  TREE      VER       WHOAMI", "", tr("Exemplo: start winmine", "Example: start winmine")];
    case "ver": return ["Microsoft Windows XP Online [5.1.2600]"];
    case "dir": return [tr(" O volume na unidade C não tem nome.", " Volume in drive C has no label."), tr(" Pasta de C:\\Documents and Settings\\Todos", " Directory of C:\\Documents and Settings\\Everyone"), "", "24/12/2002  03:12    <DIR>          .", "24/12/2002  03:12    <DIR>          ..", tr("24/12/2002  03:14             4.096 trabalho_final.txt", "12/24/2002  03:14             4,096 final_paper.txt"), tr("24/12/2002  03:15             4.096 trabalho_final_AGORA_VAI.txt", "12/24/2002  03:15             4,096 final_paper_REALLY.txt"), tr("               2 arquivo(s)          8.192 bytes", "               2 File(s)          8,192 bytes")];
    case "tree": return ["C:.", tr("├───Meus documentos", "├───My Documents"), tr("│   ├───Minhas imagens", "│   ├───My Pictures"), tr("│   └───Minhas músicas", "│   └───My Music"), "└───WINDOWS", "    └───system32"];
    case "ipconfig": return [tr("Configuração de IP do Windows", "Windows IP Configuration"), "", tr("Adaptador Ethernet Conexão local:", "Ethernet adapter Local Area Connection:"), "", tr("        Endereço IP . . . . . . . . . : 192.168.0.1", "        IP Address. . . . . . . . . . : 192.168.0.1"), tr("        Máscara de sub-rede . . . . . : 255.255.255.0", "        Subnet Mask . . . . . . . . . : 255.255.255.0")];
    case "ping": return [32, 31, 220, 33].map((ms) => tr(`Resposta de 200.221.2.45: bytes=32 tempo=${ms}ms TTL=54`, `Reply from 200.221.2.45: bytes=32 time=${ms}ms TTL=54`));
    case "whoami": return [tr("todo mundo", "everyone")];
    case "tasklist": case "net": return command === "net" ? [tr(`Contas de usuário neste computador: ${people}`, `User accounts on this computer: ${people}`)] : [tr(`Janelas abertas: ${windows}`, `Open windows: ${windows}`)];
    case "format": return [tr("O volume está sendo usado por outras pessoas. Acesso negado.", "The volume is in use by other people. Access denied.")];
    case "del": return [tr("C:\\WINDOWS\\system32: adeus.", "C:\\WINDOWS\\system32: goodbye.")];
    case "date": return [tr("Data atual: ter 24/12/2002", "The current date is: Tue 12/24/2002")];
    default: return [];
  }
}

const PROMPT = "C:\\Documents and Settings\\Todos>";

export default function Cmd({ win }: { win: Win }) {
  useLang();
  const { session, system } = useShell();
  // v = quantos comandos já rodaram, e os últimos deles.
  const [[total = 0, ...codes], show] = useView(win);
  const [text, setText] = useState("");
  const [typed, setTyped] = useState<Record<number, string>>({});
  const past = useRef<string[]>([]);
  const at = useRef(0);
  const input = useRef<HTMLInputElement>(null);
  const people = session.people.get().length || 1, windows = session.wins.get().length;
  useEffect(() => {
    input.current?.scrollIntoView({ block: "nearest" });
  }, [win.v]);

  function run(raw: string) {
    const line = raw.trim();
    const [first = ""] = line.toLowerCase().split(/\s+/);
    if (first === "cls") return show(total);
    let command: Command = first === "time" ? "date" : first === "rd" || first === "deltree" ? "del" : (COMMANDS as readonly string[]).includes(first) && first !== "?" ? (first as Command) : "?";
    const found = programFor(command === "start" ? line.slice(5) : line);
    if (!line) return;
    if (command === "?" && found) command = "start";
    setTyped({ ...typed, [total]: raw });
    show(total + 1, ...[...codes, COMMANDS.indexOf(command)].slice(-KEEP));
    if (command === "exit") session.close(win.id);
    else if (command === "shutdown" || found === "shutdown") system("shutdown");
    else if (found === "crash" || (command === "del" && /system32/i.test(line))) system("crash");
    else if (command === "start") { if (found) session.open(...found); else session.open("error", "0"); }
  }

  const green = codes.filter((c) => COMMANDS[c] === "color").length % 2 === 1;
  return (
    <div className={`cmd${green ? " green" : ""}`} onClick={() => !getSelection()?.toString() && input.current?.focus()}>
      <pre>{`Microsoft Windows XP Online [${tr("versão", "Version")} 5.1.2600]\n${tr("(C) Copyright 2001-2026 Fãs do Windows XP.", "(C) Copyright 2001-2026 Windows XP fans.")}\n\n`}</pre>
      {codes.map((code, i) => {
        const n = total - codes.length + i, command = COMMANDS[code] ?? "?";
        const line = typed[n] ?? (command === "?" ? "???" : (FULL[command] ?? command));
        const out = output(command, people, windows);
        if (command === "?") out[0] = `'${line.trim().split(/\s+/)[0]}' ${out[0]}`;
        if (command === "echo" && typed[n]) out.push(typed[n].trim().slice(5));
        return <pre key={n}>{`${PROMPT}${line}\n${out.map((l) => `${l}\n`).join("")}\n`}</pre>;
      })}
      <form onSubmit={(e) => {
        e.preventDefault();
        if (text.trim()) past.current.push(text);
        at.current = past.current.length;
        run(text);
        setText("");
      }}>
        <span>{PROMPT}</span>
        <input
          ref={input} value={text} autoFocus={win.by === session.uid} maxLength={200} spellCheck={false} autoCapitalize="off" autoComplete="off" aria-label={tr("Comando", "Command")}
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
