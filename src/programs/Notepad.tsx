"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Win } from "@/desktop/windows";
import { getLang, tr } from "@/lib/i18n";
import { useAppData, useShell } from "@/shell/context";
import { MenuBar } from "@/shell/Menu";
import { merge, moveCaret } from "./merge";

const MAX = 4000;

export function download(name: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export default function Notepad({ win }: { win: Win }) {
  const { session } = useShell();
  const { backend, base } = useAppData(win);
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
  const path = `${base}/text`;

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
    const stop = backend.watch(path, (v) => {
      room.current = typeof v === "string" ? v : "";
      if (!sending.current) catchUp();
    });
    return () => {
      stop();
      alive.current = false;
      if (!pending.current) return;
      clearTimeout(pending.current);
      pending.current = null;
      // Janela fechada não precisa mais do texto; quem só saiu da sala, sim.
      if (session.wins.get().some((w) => w.id === win.id)) void flush();
    };
  }, [backend, path, flush, catchUp, session, win.id]);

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
          { label: tr("Salvar no computador", "Save to computer"), onPick: () => download(tr("sem título.txt", "untitled.txt"), new Blob([text], { type: "text/plain" })) },
          "-", { label: tr("Sair", "Exit"), onPick: () => session.close(win.id) },
        ]],
        [tr("Editar", "Edit"), [
          { label: tr("Selecionar tudo", "Select all"), onPick: () => { area.current?.focus(); area.current?.select(); } },
          { label: tr("Hora e data", "Time/Date"), hint: "F5", onPick: stamp },
        ]],
        [tr("Formatar", "Format"), [{ label: tr("Quebra de linha", "Word wrap"), mark: wrap, onPick: () => setWrap(!wrap) }]],
      ]} />
      <textarea
        ref={area}
        value={text}
        maxLength={MAX}
        wrap={wrap ? "soft" : "off"}
        spellCheck={false}
        aria-label={tr("Texto", "Text")}
        onChange={(e) => type(e.target.value)}
        onCompositionStart={() => { composing.current = true; }}
        onCompositionEnd={() => { composing.current = false; if (!sending.current) catchUp(); }}
        onKeyDown={(e) => { if (e.key === "F5") { e.preventDefault(); stamp(); } }}
      />
      <div className="status"><span>{win.mine ? tr("Só você vê", "Only you see this") : tr("Todos na sala escrevem aqui", "Everyone in the room writes here")}</span><span>{text.length}/{MAX}</span></div>
      <input ref={file} type="file" accept=".txt,text/plain" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; void f?.slice(0, MAX * 4).text().then(type); }} />
    </div>
  );
}
