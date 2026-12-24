"use client";
import type { Win } from "@/desktop/windows";
import { getLang, tr } from "@/lib/i18n";
import { play } from "@/lib/sounds";
import { useAppValue } from "@/shell/context";
import { decode, encode, press } from "./calc";

const KEYS: [string, string, string][] = [
  ["back", "←", "r wide"], ["CE", "CE", "r"], ["C", "C", "r wide2"],
  ["7", "7", ""], ["8", "8", ""], ["9", "9", ""], ["/", "÷", "r"], ["sqrt", "√", ""],
  ["4", "4", ""], ["5", "5", ""], ["6", "6", ""], ["*", "×", "r"], ["%", "%", ""],
  ["1", "1", ""], ["2", "2", ""], ["3", "3", ""], ["-", "−", "r"], ["inv", "1/x", ""],
  ["0", "0", ""], ["neg", "±", ""], [".", ",", ""], ["+", "+", "r"], ["=", "=", "r"],
];
const NAMES: Record<string, () => string> = {
  back: () => tr("Apagar um número", "Backspace"), "/": () => tr("dividir", "divide"), "*": () => tr("vezes", "times"),
  "-": () => tr("menos", "minus"), "+": () => tr("mais", "plus"), "=": () => tr("igual", "equals"), sqrt: () => tr("raiz quadrada", "square root"),
  neg: () => tr("trocar o sinal", "change sign"), inv: () => tr("um sobre x", "one over x"),
};
const TYPED: Record<string, string> = { Enter: "=", Backspace: "back", Escape: "C", Delete: "CE", ",": "." };

export default function Calculator({ win }: { win: Win }) {
  const [raw, setRaw] = useAppValue(win, "calc");
  const calc = decode(raw);
  const hit = (key: string) => {
    const next = encode(press(calc, key));
    if (next.startsWith("e|") && calc.show !== "e") play("error");
    setRaw(next);
  };
  const point = getLang() === "pt" ? "," : ".";
  return (
    <div
      className="calc"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        const key = TYPED[e.key] ?? e.key;
        if (!KEYS.some(([k]) => k === key)) return;
        e.preventDefault();
        hit(key);
      }}
    >
      <output aria-live="polite">{calc.show === "e" ? tr("Erro", "Error") : calc.show.replace(".", point)}</output>
      <div className="pad">
        {KEYS.map(([key, label, cls]) => <button key={key} type="button" className={cls} aria-label={NAMES[key]?.()} onClick={() => hit(key)}>{key === "." ? point : label}</button>)}
      </div>
    </div>
  );
}
