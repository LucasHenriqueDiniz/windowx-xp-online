"use client";
import { useCallback, useEffect, useState } from "react";
import { tr } from "@/lib/i18n";
import { play } from "@/lib/sounds";
import type { Crash } from "@/sync/session";
import { BlueScreen, Boot, Farewell, Welcome } from "./Screens";

/** O computador de todos caiu: tela azul ou "está sendo desligado", e depois ele liga de novo na frente de todo mundo. */
export function Restarting({ crash, onDone }: { crash: Crash; onDone: () => void }) {
  const blue = crash.k === 0 || crash.k === 2;
  const [step, setStep] = useState<"down" | "boot" | "welcome">("down");
  useEffect(() => {
    if (!blue) play("shutdown");
    const timer = setTimeout(() => setStep("boot"), blue ? 6000 : 2800);
    return () => clearTimeout(timer);
  }, [blue]);
  const booted = useCallback(() => setStep("welcome"), []);
  if (step === "boot") return <Boot onDone={booted} />;
  if (step === "welcome") return <Welcome ready onDone={onDone} />;
  if (blue) return <BlueScreen who={crash.k === 2 ? crash.who : ""} />;
  return <Farewell text={crash.k === 3 ? tr("Restaurando as configurações do Windows…", "Restoring Windows settings…") : tr("O Windows está sendo desligado…", "Windows is shutting down…")} note={tr(`Pedido de ${crash.who}`, `Requested by ${crash.who}`)} />;
}
