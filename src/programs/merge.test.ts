import { describe, expect, it } from "vitest";
import { merge, moveCaret } from "./merge";

describe("texto escrito por duas pessoas", () => {
  it("junta mudanças em lugares diferentes", () => {
    expect(merge("um dois três", "UM dois três", "um dois três quatro")).toBe("UM dois três quatro");
    expect(merge("um dois três", "um dois três quatro", "UM dois três")).toBe("UM dois três quatro");
    expect(merge("a b c", "a c", "a b c d")).toBe("a c d");
  });
  it("não perde nada quando as duas escrevem no mesmo ponto", () => {
    expect(merge("", "bolo", "suco")).toBe("sucobolo");
    expect(merge("lista: ", "lista: bolo", "lista: suco")).toBe("lista: sucobolo");
    expect(merge("lista: x fim", "lista: bolo fim", "lista: suco fim")).toContain("bolo");
    expect(merge("lista: x fim", "lista: bolo fim", "lista: suco fim")).toContain("suco");
  });
  it("não muda nada à toa", () => {
    expect(merge("a", "a", "b")).toBe("b");
    expect(merge("a", "b", "a")).toBe("b");
    expect(merge("a", "b", "b")).toBe("b");
    expect(merge("texto", "", "")).toBe("");
  });
  it("mantém o cursor na mesma palavra", () => {
    expect(moveCaret("dois", "um dois", 4)).toBe(7);
    expect(moveCaret("dois", "dois três", 2)).toBe(2);
    expect(moveCaret("um dois três", "três", 10)).toBe(2);
  });
});
