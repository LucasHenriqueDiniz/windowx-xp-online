/** Estado da calculadora num texto só: "visor|acumulado|operação|visor novo?". É assim que ele viaja pela sala. */
export interface Calc {
  show: string;
  acc: number | null;
  op: "" | "+" | "-" | "*" | "/";
  fresh: boolean;
}

export const ZERO: Calc = { show: "0", acc: null, op: "", fresh: true };

export const encode = (c: Calc) => `${c.show}|${c.acc === null ? "" : trim(c.acc)}|${c.op}|${c.fresh ? 1 : 0}`;

export function decode(raw: unknown): Calc {
  if (typeof raw !== "string") return ZERO;
  const [show, acc, op, fresh] = raw.split("|");
  if (show !== "e" && !/^-?[0-9]*\.?[0-9]*(e[+-]?[0-9]+)?$/.test(show ?? "")) return ZERO;
  const n = acc ? Number(acc) : null;
  return { show: show || "0", acc: n !== null && Number.isFinite(n) ? n : null, op: "+-*/".includes(op) ? (op as Calc["op"]) : "", fresh: fresh !== "0" };
}

/** 0.1 + 0.2 tem que dar 0.3 no visor. */
export function trim(n: number): string {
  if (!Number.isFinite(n)) return "e";
  const s = String(Number(n.toPrecision(12)));
  return s.length > 16 ? n.toExponential(8) : s;
}

const apply = (a: number, op: Calc["op"], b: number) => (op === "+" ? a + b : op === "-" ? a - b : op === "*" ? a * b : op === "/" ? a / b : b);

export function press(c: Calc, key: string): Calc {
  if (key === "C") return ZERO;
  if (c.show === "e") return /[0-9]/.test(key) ? press(ZERO, key) : c;
  const value = Number(c.show);
  if (/^[0-9]$/.test(key)) {
    if (c.fresh) return { ...c, show: key, fresh: false };
    if (c.show.replace(/[-.]/g, "").length >= 14) return c;
    return { ...c, show: c.show === "0" ? key : c.show === "-0" ? `-${key}` : c.show + key };
  }
  switch (key) {
    case ".":
      return c.fresh ? { ...c, show: "0.", fresh: false } : c.show.includes(".") ? c : { ...c, show: `${c.show}.` };
    case "CE":
      return { ...c, show: "0", fresh: true };
    case "back":
      return c.fresh ? c : { ...c, show: /^-?.$/.test(c.show) ? "0" : c.show.slice(0, -1) };
    case "neg":
      return value === 0 ? c : { ...c, show: c.show.startsWith("-") ? c.show.slice(1) : `-${c.show}` };
    case "sqrt":
      return { ...c, show: trim(Math.sqrt(value)), fresh: true };
    case "inv":
      return { ...c, show: trim(1 / value), fresh: true };
    case "%":
      return { ...c, show: trim(((c.acc ?? 0) * value) / 100), fresh: true };
    case "=":
      return c.op ? { show: trim(apply(c.acc ?? 0, c.op, value)), acc: null, op: "", fresh: true } : { ...c, fresh: true };
    case "+": case "-": case "*": case "/": {
      // Trocar de operação sem digitar outro número não faz conta.
      if (c.op && c.fresh && c.acc !== null) return { ...c, op: key };
      const acc = c.op && c.acc !== null ? apply(c.acc, c.op, value) : value;
      const show = trim(acc);
      return show === "e" ? { ...ZERO, show } : { show, acc, op: key, fresh: true };
    }
    default:
      return c;
  }
}
