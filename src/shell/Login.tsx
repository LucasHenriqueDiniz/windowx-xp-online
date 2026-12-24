"use client";
import { useEffect, useState } from "react";
import { Avatar } from "@/art/Avatar";
import { Icon } from "@/art/Sprite";
import { setLang, tr, useLang } from "@/lib/i18n";
import { play } from "@/lib/sounds";
import { ANIMALS, displayName, loadProfile, saveProfile, type Profile } from "@/sync/people";
import { enterOnline, enterSolo, isRoomId, type EnterError } from "@/sync/enter";
import type { Session } from "@/sync/session";
import { Brand } from "./Screens";

type Choice = "invite" | "plaza" | "mine" | "solo";

export function Login({ onEnter, onOff }: { onEnter: (s: Session) => void; onOff: () => void }) {
  const lang = useLang();
  const [me, setMe] = useState<Profile>(loadProfile);
  const [invite] = useState(() => {
    const id = new URLSearchParams(location.search).get("sala") ?? "";
    return isRoomId(id) ? id : null;
  });
  const [choice, setChoice] = useState<Choice>(invite ? "invite" : "plaza");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<EnterError | "" >("");

  useEffect(() => saveProfile(me), [me]);

  const typed = choice === "invite" || choice === "mine";

  async function go(pick: Choice) {
    if (busy) return;
    setChoice(pick);
    setError("");
    if (pick === "solo") {
      play("logon");
      return onEnter(enterSolo(me));
    }
    setBusy(true);
    try {
      const session = await enterOnline(me, pick === "invite" ? { roomId: invite! } : pick === "mine" ? "mine" : "plaza");
      play("logon");
      onEnter(session);
    } catch (e) {
      play("error");
      setError((e as Error).message === "no-room" ? "no-room" : "network");
      setBusy(false);
    }
  }

  const step = (d: number) => { setMe({ ...me, avatar: (me.avatar + d + ANIMALS.length) % ANIMALS.length }); play("click"); };

  const OPTIONS: [Choice, string, string, string][] = [
    ...(invite ? [["invite", "messenger", tr("Entrar na sala do convite", "Join the invited room"), tr("Um amigo mandou este link para você.", "A friend sent you this link.")] as [Choice, string, string, string]] : []),
    ["plaza", "network", tr("Praça pública", "Public square"), tr("Com quem estiver on-line. Janelas, jogos e frases prontas.", "With whoever is online. Windows, games and ready-made phrases.")],
    ["mine", "messenger", tr("Minha sala", "My room"), tr("Um link seu para chamar amigos. Dá para escrever e desenhar juntos.", "Your own link to invite friends. Write and draw together.")],
    ["solo", "computer", tr("Só eu", "Just me"), tr("Fica neste navegador. Funciona sem internet.", "Stays in this browser. Works offline.")],
  ];

  return (
    <div className="screen login">
      <header><button type="button" onClick={() => setLang(lang === "pt" ? "en" : "pt")}>{lang === "pt" ? "English" : "Português"}</button></header>
      <main>
        <section className="who">
          <Brand big />
          <div className="picker">
            <button type="button" aria-label={tr("Retrato anterior", "Previous picture")} onClick={() => step(-1)}>‹</button>
            <Avatar a={me.avatar} size={112} />
            <button type="button" aria-label={tr("Próximo retrato", "Next picture")} onClick={() => step(1)}>›</button>
          </div>
          <p className="name">{displayName(typed && me.name.trim() ? me.name.trim() : String(me.number), me.avatar)}</p>
        </section>
        <section className="where">
          <h1>{tr("Para começar, escolha onde entrar", "To begin, choose where to go")}</h1>
          {OPTIONS.map(([id, icon, title, text]) => (
            <div key={id} className={`place${choice === id ? " on" : ""}`}>
              <button type="button" disabled={busy} data-enter={id} onClick={() => ((id === "invite" || id === "mine") && choice !== id ? setChoice(id) : void go(id))}>
                <Icon name={icon} size={44} /><span><strong>{title}</strong><small>{busy && choice === id ? tr("Entrando…", "Signing in…") : text}</small></span>
              </button>
              {choice === id && typed && (
                <form onSubmit={(e) => { e.preventDefault(); void go(id); }}>
                  <input value={me.name} maxLength={20} disabled={busy} autoFocus onChange={(e) => setMe({ ...me, name: e.target.value })} placeholder={tr("Seu nome (opcional)", "Your name (optional)")} aria-label={tr("Seu nome", "Your name")} />
                  <button type="submit" disabled={busy} aria-label={tr("Entrar", "Sign in")}>→</button>
                </form>
              )}
              {busy && choice === id && <i className="busy" />}
            </div>
          ))}
          {error && (
            <p className="oops" role="alert">
              <Icon name="warning" size={22} />
              <span>{error === "no-room" ? tr("Esta sala não existe mais. Peça outro link ao seu amigo.", "This room no longer exists. Ask your friend for a new link.") : tr("Não consegui conectar agora. Você pode entrar sozinho, funciona sem internet.", "Could not connect right now. You can go in alone, it works offline.")}</span>
            </p>
          )}
        </section>
      </main>
      <footer>
        <button type="button" onClick={onOff}><Icon name="power" size={30} />{tr("Desligar", "Turn off")}</button>
        <small>{tr("Projeto de fã, sem ligação com a Microsoft.", "Fan project, not affiliated with Microsoft.")}</small>
      </footer>
    </div>
  );
}
