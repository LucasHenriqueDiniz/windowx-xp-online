"use client";
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { Sprite } from "@/art/Sprite";
import { getLang, setLang, tr, useLang } from "@/lib/i18n";
import { play } from "@/lib/sounds";
import { displayName } from "@/sync/people";
import type { Session } from "@/sync/session";
import { ShellProvider, type SystemAction } from "./context";
import { Desktop } from "./Desktop";
import { Login } from "./Login";
import { BlueScreen, Boot, Off, Screensaver, ShutdownDialog } from "./Screens";
import { Taskbar } from "./Taskbar";

type Stage = "boot" | "login" | "desk" | "off" | "restart";

const PHONE = "(max-width: 700px), (max-height: 480px) and (pointer: coarse)";
const watchPhone = (l: () => void) => {
  const q = matchMedia(PHONE);
  q.addEventListener("change", l);
  return () => q.removeEventListener("change", l);
};
const usePhone = () => useSyncExternalStore(watchPhone, () => matchMedia(PHONE).matches, () => false);

export const SAVER_KEY = "xp-online:saver";

function Room({ session, onStage }: { session: Session; onStage: (s: Stage) => void }) {
  useLang();
  const phone = usePhone();
  const [asking, setAsking] = useState(false);
  const [saver, setSaver] = useState(false);
  const [crash, setCrash] = useState(false);

  const system = useCallback((action: SystemAction) => {
    if (action === "shutdown") setAsking(true);
    else if (action === "standby") setSaver(true);
    else if (action === "crash") setCrash(true);
    else onStage("login");
  }, [onStage]);

  const shell = useMemo(() => ({ session, system, phone }), [session, system, phone]);

  const invite = useCallback(async () => {
    const url = `${location.origin}${location.pathname}?sala=${session.roomId}`;
    try {
      if (phone && navigator.share) await navigator.share({ title: "XP Online", url });
      else {
        await navigator.clipboard.writeText(url);
        session.tell(tr("Link copiado", "Link copied"), tr("Mande para os amigos. Quem abrir cai nesta sala.", "Send it to friends. Whoever opens it lands in this room."), "link");
      }
    } catch {
      session.tell(tr("O link da sala é", "The room link is"), url, "link");
    }
  }, [phone, session]);

  // Recado de boas-vindas, no lugar em que o XP dava os dele.
  useEffect(() => {
    const timer = setTimeout(() => {
      const hi = tr(`Olá, ${displayName(session.name, session.profile.avatar)}!`, `Hello, ${displayName(session.name, session.profile.avatar)}!`);
      if (session.kind === "solo") session.tell(hi, tr("O que você fizer aqui fica guardado neste navegador.", "What you do here is saved in this browser."), "computer");
      else if (session.kind === "plaza") session.tell(hi, tr("Os ícones e as janelas com o sinal de duas pessoas são de todos. Pode mexer.", "Icons and windows with the two-people mark belong to everyone. Go ahead."), "network");
      else void invite();
    }, 1500);
    return () => clearTimeout(timer);
  }, [session, invite]);

  // Descanso depois de 4 minutos parado.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const reset = () => {
      clearTimeout(timer);
      timer = setTimeout(() => localStorage.getItem(SAVER_KEY) !== "off" && setSaver(true), 4 * 60_000);
    };
    reset();
    const events = ["pointermove", "pointerdown", "keydown"] as const;
    events.forEach((e) => window.addEventListener(e, reset));
    return () => {
      clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, reset));
    };
  }, []);

  const pick = useCallback((what: "standby" | "off" | "restart" | null) => {
    setAsking(false);
    if (what === "standby") setSaver(true);
    else if (what) onStage(what);
  }, [onStage]);

  return (
    <ShellProvider value={shell}>
      <div className={`room${phone ? " phone" : ""}`}>
        <Desktop />
        <Taskbar onInvite={() => void invite()} />
      </div>
      {asking && <ShutdownDialog onPick={pick} />}
      {saver && <Screensaver onDone={() => setSaver(false)} />}
      {crash && <BlueScreen onDone={() => setCrash(false)} />}
    </ShellProvider>
  );
}

export function App() {
  const [stage, setStage] = useState<Stage>(() => (sessionStorage.getItem("xp-online:on") ? "login" : "boot"));
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => setLang(getLang()), []);

  const go = useCallback((next: Stage) => {
    if (next !== "desk") {
      session?.leave();
      setSession(null);
    }
    if (next === "off" || next === "restart") sessionStorage.removeItem("xp-online:on");
    setStage(next);
  }, [session]);

  // Fechou a aba: sai da sala na hora.
  useEffect(() => {
    if (!session) return;
    const bye = (e: PageTransitionEvent) => !e.persisted && session.leave();
    window.addEventListener("pagehide", bye);
    return () => window.removeEventListener("pagehide", bye);
  }, [session]);

  const booted = useCallback(() => {
    sessionStorage.setItem("xp-online:on", "1");
    play("startup");
    setStage("login");
  }, []);
  const turnOn = useCallback(() => setStage("boot"), []);

  return (
    <>
      <Sprite />
      {stage === "boot" && <Boot onDone={booted} />}
      {stage === "login" && <Login onEnter={(s) => { setSession(s); setStage("desk"); }} onOff={() => go("off")} />}
      {stage === "desk" && session && <Room session={session} onStage={go} />}
      {(stage === "off" || stage === "restart") && <Off restart={stage === "restart"} onOn={turnOn} />}
    </>
  );
}
