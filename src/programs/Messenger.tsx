"use client";
import { useEffect, useRef, useState } from "react";
import { Avatar } from "@/art/Avatar";
import { Icon } from "@/art/Icon";
import type { Win } from "@/desktop/windows";
import { tr, useLang } from "@/lib/i18n";
import { useSignal } from "@/lib/signal";
import { useShell } from "@/shell/context";
import { MenuBar } from "@/shell/Menu";
import { CANNED } from "@/sync/chat";
import { displayName } from "@/sync/people";

export default function Messenger({ win }: { win: Win }) {
  useLang();
  const { session, system, enter } = useShell();
  const people = useSignal(session.people);
  const chat = useSignal(session.chat);
  const [text, setText] = useState("");
  const [rest, setRest] = useState(false);
  const end = useRef<HTMLDivElement>(null);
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
    if (!ok) session.tell("Windows Messenger", tr("Espere um instante antes de mandar outra mensagem.", "Wait a moment before sending another message."), "warning");
    setTimeout(() => setRest(false), 900);
  }

  const menus = <MenuBar menus={[
    [tr("Arquivo", "File"), [{ label: tr("Fechar", "Close"), onPick: () => session.close(win.id) }]],
    [tr("Ações", "Actions"), [{ label: tr("Chamar a atenção", "Send a nudge"), off: session.kind === "solo", onPick: () => void send("n") }, ...(session.kind === "friends" ? [{ label: tr("Chamar amigos…", "Invite friends…"), onPick: () => system("invite") }] : [])]],
    [tr("Ajuda", "Help"), [{ label: tr("Sobre o Windows Messenger", "About Windows Messenger"), onPick: () => session.open("about") }]],
  ]} />;

  if (session.kind === "solo") {
    return (
      <div className="msn">
        {menus}
        <div className="signin"><Icon name="messenger" size={48} /><p>{tr("Você não está conectado.", "You are not signed in.")}</p><button type="button" className="link" onClick={() => enter("plaza")}>{tr("Clique aqui para entrar no Windows de todo mundo", "Click here to sign in to everyone's Windows")}</button></div>
      </div>
    );
  }

  return (
    <div className="msn">
      {menus}
      <p className="to"><Icon name="messenger" size={16} />{tr("Para:", "To:")} <b>{plaza ? tr("todo mundo neste computador", "everyone on this computer") : tr("quem está nesta sala", "everyone in this room")}</b></p>
      <div className="talk">
        <div className="log" role="log">
          {!chat.length && <p className="note">{tr("Ninguém falou nada ainda.", "Nobody has said anything yet.")}</p>}
          {chat.map((m) => (
            m.kind === "nudge"
              ? <p key={`${m.i}-${m.at}`} className="note">{m.by === session.uid ? tr("Você acabou de chamar a atenção.", "You have just sent a nudge.") : tr(`${displayName(m.n, m.a)} acabou de chamar a sua atenção.`, `${displayName(m.n, m.a)} has just sent you a nudge.`)}</p>
              : <p key={`${m.i}-${m.at}`}><strong>{tr(`${displayName(m.n, m.a)} diz:`, `${displayName(m.n, m.a)} says:`)}</strong>{m.text}</p>
          ))}
          <div ref={end} />
        </div>
        <ul aria-label={tr("On-line", "Online")}>
          <li className="head">{tr("On-line", "Online")} ({people.length})</li>
          {people.map((p) => <li key={p.uid}><Avatar a={p.a} size={24} /><span>{displayName(p.n, p.a)}{p.uid === session.uid && <small>{tr("você", "you")}</small>}</span></li>)}
        </ul>
      </div>
      <div className="say">
        <button type="button" className="shake" disabled={rest} onClick={() => void send("n")}><Icon name="alert" size={16} />{tr("Chamar a atenção", "Nudge")}</button>
        {plaza ? (
          <div className="canned">{Object.entries(CANNED).map(([id, label]) => <button key={id} type="button" disabled={rest} onClick={() => void send("c", id)}>{label()}</button>)}</div>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); if (text.trim()) void send("t", text.trim()); }}>
            <input value={text} maxLength={240} onChange={(e) => setText(e.target.value)} aria-label={tr("Mensagem", "Message")} />
            <button type="submit" className="btn" disabled={rest || !text.trim()}>{tr("Enviar", "Send")}</button>
          </form>
        )}
      </div>
    </div>
  );
}
