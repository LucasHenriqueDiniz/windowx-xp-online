"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Win } from "@/desktop/windows";
import { getLang, tr } from "@/lib/i18n";
import { useShell, useView } from "@/shell/context";
import { MenuBar, type MenuItem } from "@/shell/Menu";
import { merge, moveCaret } from "./merge";
import { NOTES } from "./notes";

const MAX = 4000;

export function download(name: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

const help = (open: () => void): [string, MenuItem[]] => [tr("Ajuda", "Help"), [{ label: tr("Sobre o Bloco de notas", "About Notepad"), onPick: open }]];

/**
 * No Windows de todos ninguém escreve texto livre. Cada tecla, de quem quer que seja,
 * puxa a próxima letra de um texto pronto; apagar volta. A sala guarda só dois números.
 */
function Typewriter({ win }: { win: Win }) {
  const { session } = useShell();
  const [v, show] = useView(win);
  const doc = v.length ? v[0] % NOTES.length : win.t % NOTES.length;
  const full = NOTES[doc].text();
  const [count, setCount] = useState(v[1] ?? 0);
  const [seen, setSeen] = useState(win.v);
  const area = useRef<HTMLTextAreaElement>(null);
  const mine = useRef(count);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  if (seen !== win.v) {
    setSeen(win.v);
    setCount(v[1] ?? 0);
  }
  useEffect(() => {
    if (!timer.current) mine.current = count;
    const el = area.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [count]);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  function type(by: number) {
    mine.current = Math.max(0, Math.min(full.length, mine.current + by));
    setCount(mine.current);
    timer.current ??= setTimeout(() => { timer.current = null; show(doc, mine.current); }, 120);
  }
  const text = full.slice(0, count);

  return (
    <div className="notepad">
      <MenuBar menus={[
        [tr("Arquivo", "File"), [
          { label: tr("Novo", "New"), hint: "Ctrl+N", onPick: () => show((doc + 1) % NOTES.length, 0) },
          { label: tr("Abrir…", "Open…"), sub: NOTES.map((n, i) => ({ label: `${n.file()}.txt`, icon: "textfile", onPick: () => show(i, n.text().length) })) },
          { label: tr("Salvar como…", "Save As…"), onPick: () => download(`${NOTES[doc].file()}.txt`, new Blob([text], { type: "text/plain" })) },
          "-", { label: tr("Sair", "Exit"), onPick: () => session.close(win.id) },
        ]],
        [tr("Editar", "Edit"), [{ label: tr("Excluir tudo", "Delete all"), hint: "Del", off: !count, onPick: () => show(doc, 0) }]],
        help(() => session.open("about")),
      ]} />
      <textarea
        ref={area} value={text} autoFocus={win.by === session.uid} spellCheck={false} autoCapitalize="off" autoComplete="off" aria-label={tr("Texto", "Text")}
        // No celular não há "tecla": o que chega é a mudança do campo.
        onChange={(e) => type(e.target.value.length > text.length ? e.target.value.length - text.length : -1)}
        onKeyDown={(e) => {
          if (e.ctrlKey || e.metaKey || e.altKey) return;
          if (e.key === "Backspace" || e.key === "Delete") { e.preventDefault(); type(-1); }
          else if (e.key.length === 1 || e.key === "Enter") { e.preventDefault(); type(1); }
        }}
        onPaste={(e) => e.preventDefault()}
      />
      <div className="status"><span>{tr("Aqui todos escrevem juntos: cada tecla puxa a próxima letra. Texto livre, só em Minha sala.", "Everyone writes together here: each key pulls the next letter. Free text only in My room.")}</span></div>
    </div>
  );
}

function Free({ win }: { win: Win }) {
  const { session } = useShell();
  const backend = session.shared;
  const [v] = useView(win);
  const start = v.length ? (NOTES[v[0]]?.text().slice(0, v[1]) ?? "") : "";
  const [text, setText] = useState("");
  const [wrap, setWrap] = useState(true);
  const area = useRef<HTMLTextAreaElement>(null);
  const file = useRef<HTMLInputElement>(null);
  /** O que está na tela, o último texto em comum com a sala e o que a sala tem agora. */
  const latest = useRef("");
  const common = useRef("");
  const room = useRef("");
  const pending = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sending = useRef(false);
  const alive = useRef(true);
  const composing = useRef(false);
  const path = `app/${win.id}/text`;

  /** Traz para a tela o que os outros escreveram, sem tirar o cursor do lugar. */
  const catchUp = useCallback(() => {
    // No meio de um acento ou de uma palavra do teclado do celular, trocar o texto cortaria a digitação.
    if (composing.current) return;
    const before = latest.current;
    const next = merge(common.current, before, room.current).slice(0, MAX);
    common.current = room.current;
    if (next === before) return;
    latest.current = next;
    const el = area.current;
    if (el) {
      // Texto e cursor mudam no mesmo passo: se esperasse o React, a próxima letra cairia no lugar errado.
      const { selectionStart: a, selectionEnd: b } = el;
      el.value = next;
      if (document.activeElement === el) el.setSelectionRange(moveCaret(before, next, a), moveCaret(before, next, b));
    }
    setText(next);
  }, []);

  const flush = useCallback(async function send() {
    pending.current = null;
    if (sending.current) return;
    sending.current = true;
    const from = common.current, mine = latest.current;
    const ok = await backend.change(path, (now) => merge(from, mine, typeof now === "string" ? now : "").slice(0, MAX) || null);
    sending.current = false;
    if (!alive.current) return;
    if (ok) {
      // O que eu mandei agora é comum a todos; o que digitei nesse meio-tempo ainda não.
      common.current = mine;
      catchUp();
    }
    if (latest.current !== common.current) pending.current ??= setTimeout(() => void send(), ok ? 220 : 2000);
  }, [backend, path, catchUp]);

  useEffect(() => {
    alive.current = true;
    const stop = backend.watch(path, (value) => {
      room.current = typeof value === "string" ? value : "";
      if (!sending.current) catchUp();
    });
    // Aberto a partir de um arquivo pronto: quem abriu põe o texto na sala.
    if (start && win.by === session.uid) void backend.claim(path, start);
    return () => {
      stop();
      alive.current = false;
      if (!pending.current) return;
      clearTimeout(pending.current);
      pending.current = null;
      // Janela fechada não precisa mais do texto; quem só saiu da sala, sim.
      if (session.wins.get().some((w) => w.id === win.id)) void flush();
    };
  }, [backend, path, flush, catchUp, session, win.id, win.by, start]);

  function type(value: string) {
    latest.current = value.slice(0, MAX);
    setText(latest.current);
    pending.current ??= setTimeout(() => void flush(), 220);
  }

  function insert(piece: string) {
    const el = area.current;
    if (!el) return;
    const { selectionStart: a, selectionEnd: b } = el;
    type(text.slice(0, a) + piece + text.slice(b));
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(a + piece.length, a + piece.length); });
  }
  const stamp = () => insert(new Date().toLocaleString(getLang() === "pt" ? "pt-BR" : "en-US", { dateStyle: "short", timeStyle: "short" }));

  return (
    <div className="notepad">
      <MenuBar menus={[
        [tr("Arquivo", "File"), [
          { label: tr("Novo", "New"), onPick: () => type("") },
          { label: tr("Abrir…", "Open…"), onPick: () => file.current?.click() },
          { label: tr("Salvar como…", "Save As…"), onPick: () => download(tr("sem título.txt", "untitled.txt"), new Blob([text], { type: "text/plain" })) },
          "-", { label: tr("Sair", "Exit"), onPick: () => session.close(win.id) },
        ]],
        [tr("Editar", "Edit"), [
          { label: tr("Selecionar tudo", "Select All"), onPick: () => { area.current?.focus(); area.current?.select(); } },
          { label: tr("Data/hora", "Time/Date"), hint: "F5", onPick: stamp },
        ]],
        [tr("Formatar", "Format"), [{ label: tr("Quebra automática de linha", "Word Wrap"), mark: wrap, onPick: () => setWrap(!wrap) }]],
        help(() => session.open("about")),
      ]} />
      <textarea
        ref={area}
        value={text}
        maxLength={MAX}
        wrap={wrap ? "soft" : "off"}
        spellCheck={false}
        autoFocus={win.by === session.uid}
        aria-label={tr("Texto", "Text")}
        onChange={(e) => type(e.target.value)}
        onCompositionStart={() => { composing.current = true; }}
        onCompositionEnd={() => { composing.current = false; if (!sending.current) catchUp(); }}
        onKeyDown={(e) => { if (e.key === "F5") { e.preventDefault(); stamp(); } }}
      />
      <input ref={file} type="file" accept=".txt,text/plain" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; void f?.slice(0, MAX * 4).text().then(type); }} />
    </div>
  );
}

export default function Notepad({ win }: { win: Win }) {
  const { session } = useShell();
  return session.kind === "plaza" ? <Typewriter win={win} /> : <Free win={win} />;
}
