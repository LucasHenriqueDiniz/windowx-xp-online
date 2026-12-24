"use client";
import { useEffect, useRef, useState } from "react";
import { Avatar } from "@/art/Avatar";
import type { Win } from "@/desktop/windows";
import { tr } from "@/lib/i18n";
import { useSignal } from "@/lib/signal";
import { useShell } from "@/shell/context";
import { CANNED } from "@/sync/chat";
import { COLORS, displayName } from "@/sync/people";

export default function Messenger({ win }: { win: Win }) {
  const { session } = useShell();
  const people = useSignal(session.people);
  const chat = useSignal(session.chat);
  const [text, setText] = useState("");
  const [rest, setRest] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const solo = session.kind === "solo";
  const plaza = session.kind === "plaza";

  useEffect(() => {
    // Chaves de propósito: no Chrome novo isto devolve uma promessa, e o React a chamaria como limpeza.
    end.current?.scrollIntoView({ block: "nearest" });
  }, [chat]);

  async function send(kind: "t" | "c" | "n", value?: string) {
    if (rest) return;
    setRest(true);
    const ok = await session.say(kind, value);
    if (ok && kind === "t") setText("");
    if (!ok) session.tell(tr("Calma aí", "Easy there"), tr("Espere um instante antes de mandar outra.", "Wait a moment before sending another."), "warning");
    setTimeout(() => setRest(false), 900);
  }

  if (solo) {
    return (
      <div className="msn empty">
        <Avatar a={session.profile.avatar} size={72} />
        <p>{tr("Você está sozinho neste computador. Para conversar, troque de sala no menu iniciar.", "You are alone on this computer. To chat, change rooms from the start menu.")}</p>
      </div>
    );
  }

  return (
    <div className="msn" data-win-id={win.id}>
      <ul className="roster" aria-label={tr("Na sala", "In the room")}>
        {people.map((p) => (
          <li key={p.uid} title={displayName(p.n, p.a)}>
            <Avatar a={p.a} size={34} /><span style={{ color: COLORS[p.c] }}>{displayName(p.n, p.a)}{p.uid === session.uid && <small>{tr("você", "you")}</small>}</span>
          </li>
        ))}
      </ul>
      <div className="log" role="log">
        {!chat.length && <p className="hint">{tr("Ninguém falou nada ainda. Puxe assunto.", "Nobody has said anything yet. Say hi.")}</p>}
        {chat.map((m) => (
          m.kind === "nudge"
            ? <p key={`${m.i}-${m.at}`} className="nudge">{m.by === session.uid ? tr("Você chamou a atenção de todos.", "You nudged everyone.") : tr(`${displayName(m.n, m.a)} chamou a atenção.`, `${displayName(m.n, m.a)} sent a nudge.`)}</p>
            : <p key={`${m.i}-${m.at}`}><strong>{tr(`${displayName(m.n, m.a)} diz:`, `${displayName(m.n, m.a)} says:`)}</strong>{m.text}</p>
        ))}
        <div ref={end} />
      </div>
      <div className="say">
        <button type="button" className="btn shake" disabled={rest} onClick={() => void send("n")}>{tr("Chamar a atenção", "Nudge")}</button>
        {plaza ? (
          <div className="canned">{Object.entries(CANNED).map(([id, label]) => <button key={id} type="button" disabled={rest} onClick={() => void send("c", id)}>{label()}</button>)}</div>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); if (text.trim()) void send("t", text.trim()); }}>
            <input value={text} maxLength={240} onChange={(e) => setText(e.target.value)} placeholder={tr("Escreva uma mensagem", "Type a message")} aria-label={tr("Mensagem", "Message")} />
            <button type="submit" className="btn" disabled={rest || !text.trim()}>{tr("Enviar", "Send")}</button>
          </form>
        )}
      </div>
    </div>
  );
}
