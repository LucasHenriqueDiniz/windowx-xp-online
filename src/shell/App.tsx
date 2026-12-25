"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Sprite } from "@/art/Icon";
import { ArtStyle } from "@/art/Style";
import { getLang, setLang, tr } from "@/lib/i18n";
import { play } from "@/lib/sounds";
import { enterOnline, enterSolo, isRoomId } from "@/sync/enter";
import { loadProfile, saveProfile } from "@/sync/people";
import type { Session } from "@/sync/session";
import type { Where } from "./context";
import { Logon } from "./Logon";
import { Room } from "./Room";
import { Boot, Off, Welcome } from "./Screens";

type Stage = "boot" | "welcome" | "desk" | "logon" | "off";

const ON = "xp-online:on";
/** Sem resposta neste tempo, a pessoa entra sozinha em vez de olhar para uma tela parada. */
const PATIENCE = 12_000;

const invited = (): Where => {
  const id = new URLSearchParams(location.search).get("sala") ?? "";
  return isRoomId(id) ? { roomId: id } : "plaza";
};

/** O endereço guarda a sala de amigos, então recarregar a página volta para o mesmo lugar. */
function keepAddress(session: Session) {
  const url = new URL(location.href);
  if (session.kind === "friends") url.searchParams.set("sala", session.roomId);
  else url.searchParams.delete("sala");
  if (url.href !== location.href) history.replaceState(null, "", url);
}

const enter = (where: Where, onLogin: () => void) => {
  const me = loadProfile();
  saveProfile(me);
  return where === "solo" ? Promise.resolve(enterSolo(me)) : enterOnline(me, where, onLogin);
};

export function App() {
  const [stage, setStage] = useState<Stage>(() => (sessionStorage.getItem(ON) ? "welcome" : "boot"));
  /** Já conectou, mas a tela de abertura ainda não terminou. */
  const [ready, setReady] = useState<Session | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [lost, setLost] = useState(false);
  const attempt = useRef(0);

  const connect = useCallback((where: Where) => {
    const mine = ++attempt.current;
    const current = () => attempt.current === mine;
    setReady(null);
    setLost(false);
    let signedIn = false;
    const alone = () => {
      if (!current()) return;
      attempt.current++;
      const solo = enterSolo(loadProfile());
      // O plano grátis do Firebase aceita 100 pessoas ao mesmo tempo. A seguinte entra na internet, mas o banco não responde.
      const [title, body] = signedIn
        ? [tr("O Windows de todo mundo não respondeu", "Everyone's Windows did not answer"), tr("Ele aceita umas 100 pessoas e pode estar cheio. Por enquanto só você está aqui. Clique neste ícone para tentar de novo.", "It takes about 100 people and may be full. For now you are alone here. Click this icon to try again.")]
        : [tr("Um cabo de rede não está conectado", "A network cable is unplugged"), tr("Este computador está sem conexão, então só você está aqui. Clique neste ícone para tentar de novo.", "This computer is offline, so you are alone here. Click this icon to try again.")];
      setTimeout(() => solo.tell(title, body, "connection"), 2500);
      setReady(solo);
    };
    const giveUp = setTimeout(alone, PATIENCE);
    enter(where, () => { signedIn = true; }).then(
      (s) => { clearTimeout(giveUp); if (current()) setReady(s); else s.leave(); },
      (e: Error) => {
        clearTimeout(giveUp);
        if (e.message !== "no-room") return alone();
        if (!current()) return;
        setLost(true);
        setStage("logon");
      },
    );
  }, []);

  // Conecta enquanto a tela de ligar aparece. O React chama efeitos duas vezes em desenvolvimento.
  const begun = useRef(false);
  useEffect(() => {
    setLang(getLang());
    if (begun.current) return;
    begun.current = true;
    connect(invited());
  }, [connect]);

  // Fechou a aba: sai da sala na hora.
  useEffect(() => {
    if (!session) return;
    const bye = (e: PageTransitionEvent) => !e.persisted && session.leave();
    window.addEventListener("pagehide", bye);
    return () => window.removeEventListener("pagehide", bye);
  }, [session]);

  const leave = useCallback((next: Stage) => {
    session?.leave();
    setSession(null);
    if (next === "off") sessionStorage.removeItem(ON);
    setStage(next);
  }, [session]);

  const booted = useCallback(() => setStage("welcome"), []);
  const welcomed = useCallback(() => {
    if (!ready) return;
    play(sessionStorage.getItem(ON) ? "logon" : "startup");
    sessionStorage.setItem(ON, "1");
    keepAddress(ready);
    setSession(ready);
    setReady(null);
    setStage("desk");
  }, [ready]);
  const go = useCallback((where: Where) => { connect(where); leave("welcome"); }, [connect, leave]);
  const turnOn = useCallback(() => { connect("plaza"); setStage("boot"); }, [connect]);
  const logoff = useCallback(() => { play("logoff"); leave("logon"); }, [leave]);
  const turnOff = useCallback(() => leave("off"), [leave]);

  return (
    <>
      <ArtStyle />
      <Sprite />
      {stage === "boot" && <Boot onDone={booted} />}
      {stage === "welcome" && <Welcome ready={!!ready} onDone={welcomed} />}
      {stage === "logon" && <Logon lost={lost} onEnter={go} onOff={turnOff} />}
      {stage === "desk" && session && <Room session={session} onEnter={go} onLogoff={logoff} onOff={turnOff} />}
      {stage === "off" && <Off onOn={turnOn} />}
    </>
  );
}
