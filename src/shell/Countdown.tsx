"use client";
import { useEffect, useState } from "react";
import { Icon } from "@/art/Icon";
import { tr } from "@/lib/i18n";
import { useSignal } from "@/lib/signal";
import { timeLeft, WARNING } from "@/sync/world";
import { useShell } from "./context";

/** A janela que o vírus Blaster deixou famosa, agora por uma boa causa: avisar que tudo vai recomeçar. */
export function Countdown() {
  const { session } = useShell();
  const world = useSignal(session.world);
  const [now, setNow] = useState(0);
  const [hidden, setHidden] = useState(0);
  useEffect(() => {
    const tick = () => setNow(session.shared.now());
    const timer = setInterval(tick, 500);
    return () => clearInterval(timer);
  }, [session]);
  if (!world || !now || hidden === world.at) return null;
  const left = timeLeft(world, now);
  if (left > WARNING || left < -20_000) return null;
  const s = Math.max(0, Math.ceil(left / 1000));
  return (
    <section className="win active box countdown" role="alertdialog" aria-label={tr("Desligamento do sistema", "System Shutdown")}>
      <header><h2>{tr("Desligamento do sistema", "System Shutdown")}</h2><div className="buttons"><button type="button" className="b-close" aria-label={tr("Fechar", "Close")} onClick={() => setHidden(world.at)} /></div></header>
      <div className="body">
        <div className="words">
          <Icon name="error" size={32} />
          <p>{tr("O sistema está sendo desligado. Salve todos os trabalhos em andamento. Todas as alterações não salvas serão perdidas. Este desligamento foi iniciado por AUTORIDADE NT\\SYSTEM", "This system is shutting down. Please save all work in progress. Any unsaved changes will be lost. This shutdown was initiated by NT AUTHORITY\\SYSTEM")}</p>
        </div>
        <p className="left"><span>{tr("Tempo antes do desligamento:", "Time before shutdown:")}</span><b>00:00:{String(s).padStart(2, "0")}</b></p>
        <fieldset><legend>{tr("Mensagem", "Message")}</legend>{tr("O Windows precisa ser reiniciado porque vocês bagunçaram demais. Ele volta arrumado em instantes.", "Windows must now restart because you all made too much of a mess. It will be back, nice and tidy, in a moment.")}</fieldset>
      </div>
    </section>
  );
}
