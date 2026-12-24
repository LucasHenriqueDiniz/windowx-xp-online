"use client";
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { tr, useLang } from "@/lib/i18n";
import { useSignal } from "@/lib/signal";
import { play } from "@/lib/sounds";
import { displayName } from "@/sync/people";
import type { Session } from "@/sync/session";
import { Account } from "./Account";
import { ShellProvider, type SystemAction, type Where } from "./context";
import { Countdown } from "./Countdown";
import { Desktop } from "./Desktop";
import { MessageBox } from "./MessageBox";
import { Restarting } from "./Restarting";
import { SAVER_KEY } from "./saver";
import { BlueScreen, LogoffDialog, Screensaver, ShutdownDialog } from "./Screens";
import { Taskbar } from "./Taskbar";

const PHONE = "(max-width: 700px), (max-height: 480px) and (pointer: coarse)";
const watchPhone = (l: () => void) => {
  const q = matchMedia(PHONE);
  q.addEventListener("change", l);
  return () => q.removeEventListener("change", l);
};
const usePhone = () => useSyncExternalStore(watchPhone, () => matchMedia(PHONE).matches, () => false);

type Asking = "shutdown" | "logoff" | "account" | "sure-off" | "sure-restart" | null;

export function Room({ session, onEnter, onLogoff, onOff }: { session: Session; onEnter: (where: Where) => void; onLogoff: () => void; onOff: () => void }) {
  useLang();
  const phone = usePhone();
  const crash = useSignal(session.crash);
  const [asking, setAsking] = useState<Asking>(null);
  const [saver, setSaver] = useState(false);
  const [blue, setBlue] = useState(false);

  /** Derruba o computador de todos. Fora do Windows de todos, a tela azul é só um susto. */
  const breakIt = useCallback(async (k: 1 | 2) => {
    if (session.kind !== "plaza") return void (k === 2 && setBlue(true));
    if (await session.restart(k)) return;
    const min = Math.max(1, Math.ceil(session.restIn() / 60_000));
    play("error");
    session.tell(tr("O computador recusou", "The computer refused"), tr(`Ele acabou de reiniciar. Dá para derrubar de novo em ${min} min.`, `It has just restarted. You can take it down again in ${min} min.`), "warning");
  }, [session]);

  const invite = useCallback(async () => {
    const url = `${location.origin}${location.pathname}?sala=${session.roomId}`;
    try {
      if (phone && navigator.share) await navigator.share({ title: "Windows XP Online", url });
      else {
        await navigator.clipboard.writeText(url);
        session.tell(tr("Link copiado", "Link copied"), tr("Mande para os amigos. Quem abrir cai neste computador.", "Send it to friends. Whoever opens it lands on this computer."), "shared");
      }
    } catch {
      session.tell(tr("O link deste computador é", "The link to this computer is"), url, "shared");
    }
  }, [phone, session]);

  const system = useCallback((action: SystemAction) => {
    if (action === "standby") setSaver(true);
    else if (action === "crash") void breakIt(2);
    else if (action === "invite") void invite();
    else setAsking(action);
  }, [breakIt, invite]);

  const shell = useMemo(() => ({ session, system, phone, enter: onEnter }), [session, system, phone, onEnter]);

  // Recado de boas-vindas, no lugar em que o XP dava os dele.
  useEffect(() => {
    if (session.kind === "solo") return;
    const timer = setTimeout(() => {
      const me = displayName(session.name, session.profile.avatar);
      if (session.kind === "plaza") session.tell(tr("Este computador é de todo mundo", "This computer belongs to everyone"), tr(`Você é ${me}. O que você abrir, arrastar ou desenhar, todos veem. Eles também podem mexer no que é seu.`, `You are ${me}. Whatever you open, drag or draw, everyone sees. They can mess with your things too.`), "users");
      else session.tell(tr("Este computador é só de quem tem o link", "Only people with the link can use this computer"), tr("Para chamar alguém: Iniciar, Chamar amigos.", "To invite someone: Start, Invite friends."), "users");
    }, 1800);
    return () => clearTimeout(timer);
  }, [session]);

  // Proteção de tela depois de 5 minutos parado.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const reset = () => {
      clearTimeout(timer);
      timer = setTimeout(() => localStorage.getItem(SAVER_KEY) !== "off" && setSaver(true), 5 * 60_000);
    };
    reset();
    const events = ["pointermove", "pointerdown", "keydown"] as const;
    events.forEach((e) => window.addEventListener(e, reset));
    return () => {
      clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, reset));
    };
  }, []);

  const down = useCallback(async (what: "off" | "restart") => {
    if (session.kind === "plaza" && what === "restart") return breakIt(1);
    if (session.kind === "plaza" || what === "restart") await session.restart(1);
    if (what === "off") return onOff();
    session.crash.set({ at: Date.now(), k: 1, who: session.nameOf(session.uid) });
  }, [breakIt, onOff, session]);

  const pick = useCallback((what: "standby" | "off" | "restart" | null) => {
    setAsking(null);
    if (what === "standby") return setSaver(true);
    if (!what) return;
    // Na sala de amigos, desligar é só sair: os outros continuam.
    const others = session.people.get().length > 1 && (session.kind === "plaza" || what === "restart");
    if (others) setAsking(what === "off" ? "sure-off" : "sure-restart");
    else void down(what);
  }, [down, session]);

  const close = useCallback(() => setAsking(null), []);
  const restarted = useCallback(() => { session.crash.set(null); play("startup"); }, [session]);
  const unblue = useCallback(() => setBlue(false), []);
  const wake = useCallback(() => setSaver(false), []);

  return (
    <ShellProvider value={shell}>
      <div className={`room${phone ? " phone" : ""}`} inert={!!crash}>
        <Desktop />
        <Taskbar />
        {session.kind === "plaza" && !crash && <Countdown />}
      </div>
      <div className={phone ? "phone" : ""}>
        {asking === "shutdown" && <ShutdownDialog onPick={pick} />}
        {asking === "logoff" && <LogoffDialog onPick={(ok) => { close(); if (ok) onLogoff(); }} />}
        {asking === "account" && <Account onClose={close} />}
        {(asking === "sure-off" || asking === "sure-restart") && (
          <MessageBox
            title={tr("Desligar o Windows", "Shut Down Windows")} icon="warning"
            text={tr("Outras pessoas estão conectadas a este computador. Desligar o Windows pode fazer com que elas percam dados.\n\nDeseja continuar?", "Other people are logged on to this computer. Shutting down Windows might cause them to lose data.\n\nDo you want to continue?")}
            buttons={[[tr("Sim", "Yes"), () => { close(); void down(asking === "sure-off" ? "off" : "restart"); }], [tr("Não", "No"), close]]}
            onClose={close}
          />
        )}
      </div>
      {saver && !crash && <Screensaver onDone={wake} />}
      {blue && <BlueScreen who="" onDone={unblue} />}
      {crash && <Restarting key={crash.at} crash={crash} onDone={restarted} />}
    </ShellProvider>
  );
}
