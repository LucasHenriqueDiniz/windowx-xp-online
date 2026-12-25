"use client";
import { useState } from "react";
import type { Win } from "@/desktop/windows";
import { getLang, tr } from "@/lib/i18n";
import { play } from "@/lib/sounds";
import { useAppValue, useShell } from "@/shell/context";
import { MenuBar } from "@/shell/Menu";
import { decode, encode, press, trim, type Calc } from "./calc";

/** Na ordem da calculadora do XP, linha a linha. A primeira coluna é a da memória. */
const KEYS: [string, string, string][] = [
  ["MC", "MC", "r"], ["7", "7", ""], ["8", "8", ""], ["9", "9", ""], ["/", "/", "r"], ["sqrt", "sqrt", ""],
  ["MR", "MR", "r"], ["4", "4", ""], ["5", "5", ""], ["6", "6", ""], ["*", "*", "r"], ["%", "%", ""],
  ["MS", "MS", "r"], ["1", "1", ""], ["2", "2", ""], ["3", "3", ""], ["-", "-", "r"], ["inv", "1/x", ""],
  ["M+", "M+", "r"], ["0", "0", ""], ["neg", "+/-", ""], [".", ",", ""], ["+", "+", "r"], ["=", "=", "r"],
];
const NAMES: Record<string, () => string> = {
  "/": () => tr("dividir", "divide"), "*": () => tr("vezes", "times"),
  "-": () => tr("menos", "minus"), "+": () => tr("mais", "plus"), "=": () => tr("igual", "equals"), sqrt: () => tr("raiz quadrada", "square root"),
  neg: () => tr("trocar o sinal", "change sign"), inv: () => tr("um sobre x", "one over x"),
};
const TYPED: Record<string, string> = { Enter: "=", Backspace: "back", Escape: "C", Delete: "CE", ",": "." };

export default function Calculator({ win }: { win: Win }) {
  const { session } = useShell();
  const [raw] = useAppValue(win, "calc");
  const [memory, setMemory] = useState(0);
  const calc = decode(raw);
  /** A tecla vale sobre a conta que está no banco, e não sobre a que esta tela mostra: com dois apertando juntos, nenhuma se perde. */
  const change = (next: (c: Calc) => Calc) => {
    session.touch(win.id);
    void session.shared.change(`app/${win.id}/calc`, (now) => encode(next(decode(now))), true);
  };
  const hit = (key: string) => {
    if (key[0] === "M") {
      const value = Number(calc.show);
      if (key === "MR") change((c) => ({ ...c, show: trim(memory), fresh: true }));
      else if (Number.isFinite(value)) setMemory(key === "MC" ? 0 : key === "MS" ? value : memory + value);
      return;
    }
    if (calc.show !== "e" && press(calc, key).show === "e") play("error");
    change((c) => press(c, key));
  };
  const point = getLang() === "pt" ? "," : ".";
  const shown = calc.show === "e" ? tr("Não é possível dividir por zero.", "Cannot divide by zero.") : calc.show.includes(".") || calc.show.includes("e") ? calc.show.replace(".", point) : `${calc.show}${point}`;
  const key = ([id, label, cls]: [string, string, string]) => <button key={id} type="button" className={cls} aria-label={NAMES[id]?.()} onClick={() => hit(id)}>{id === "." ? point : label}</button>;
  return (
    <div
      className="calc"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        const typed = TYPED[e.key] ?? e.key;
        if (!["back", "C", "CE"].includes(typed) && !KEYS.some(([k]) => k === typed && k[0] !== "M")) return;
        e.preventDefault();
        hit(typed);
      }}
    >
      <MenuBar menus={[
        [tr("Editar", "Edit"), [{ label: tr("Copiar", "Copy"), hint: "Ctrl+C", onPick: () => void navigator.clipboard?.writeText(calc.show) }]],
        [tr("Exibir", "View"), [{ label: tr("Padrão", "Standard"), mark: true }, { label: tr("Científica", "Scientific"), off: true }]],
        [tr("Ajuda", "Help"), [{ label: tr("Sobre a Calculadora", "About Calculator"), onPick: () => session.open("about") }]],
      ]} />
      <output aria-live="polite">{shown}</output>
      <div className="top"><i>{memory ? "M" : ""}</i>{key(["back", "Backspace", "r"])}{key(["CE", "CE", "r"])}{key(["C", "C", "r"])}</div>
      <div className="pad">{KEYS.map(key)}</div>
    </div>
  );
}
