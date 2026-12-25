"use client";
import { useEffect, useRef } from "react";
import { Icon } from "@/art/Icon";
import { messageAt } from "@/desktop/errors";
import { numbers, type Win } from "@/desktop/windows";
import { play } from "@/lib/sounds";
import { useShell } from "@/shell/context";

export default function ErrorBox({ win }: { win: Win }) {
  const { session } = useShell();
  const message = messageAt(numbers(win.v)[0]);
  const ok = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    play(message.icon === "error" ? "error" : message.icon === "warning" ? "warning" : "ding");
    if (win.by === session.uid) ok.current?.focus();
  }, [message, win.by, session.uid]);
  return (
    <div className="message">
      <div className="words"><Icon name={message.icon} size={32} /><p>{message.text()}</p></div>
      <div className="actions"><button type="button" ref={ok} className="btn main" onClick={() => session.close(win.id)}>OK</button></div>
    </div>
  );
}
