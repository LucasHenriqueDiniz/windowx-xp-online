import { describe, expect, it } from "vitest";
import { layoutIcons } from "./icons";
import { arrange, fitInArea, freeSlot, placeWindow, readWins, resizeBox, titleOf, topWindow } from "./windows";

const raw = { p: "calc", x: 10, y: 20, w: 200, h: 200, s: "n", z: 5, t: 1, by: "a", at: 1 };

describe("janelas vindas da rede", () => {
  it("ignora o que está malformado sem derrubar as outras", () => {
    const wins = readWins({ w0: raw, w1: { ...raw, p: "virus" }, w2: "x", w3: { ...raw, x: "a" }, w99: raw, w4: null });
    expect(wins.map((w) => w.id)).toEqual(["w0"]);
  });
  it("aguenta lista, texto e nada no lugar do objeto", () => {
    expect(readWins(null)).toEqual([]);
    expect(readWins("oi")).toEqual([]);
  });
  it("o que está aberto dentro só passa em números", () => {
    const [a, b] = readWins({ w0: { ...raw, p: "computer", v: "6" }, w1: { ...raw, p: "computer", v: "<b>oi</b>" } });
    expect([a.v, b.v]).toEqual(["6", ""]);
    expect([titleOf(a), titleOf(b)]).toEqual(["Lixeira", "Meu computador"]);
  });
  it("corta medida absurda", () => expect(readWins({ w0: { ...raw, w: 1e9, x: -1e9 } })[0]).toMatchObject({ w: 4000, x: -4000 }));
  it("acha o primeiro lugar livre e avisa quando acabou", () => {
    const wins = readWins({ w0: raw, w2: raw });
    expect(freeSlot(wins)).toBe("w1");
    expect(freeSlot(readWins(Object.fromEntries(Array.from({ length: 16 }, (_, i) => [`w${i}`, raw]))))).toBeNull();
  });
  it("a de cima é a mexida por último que não está minimizada", () => {
    const wins = readWins({ w0: { ...raw, z: 9, s: "m" }, w1: { ...raw, z: 7 }, w2: raw });
    expect(topWindow(wins)?.id).toBe("w1");
  });
});

describe("posição e tamanho", () => {
  it("janela nova cabe até em tela de celular", () => {
    for (let n = 0; n < 20; n++) {
      const b = placeWindow("paint", n, { w: 390, h: 740 });
      expect(b.x).toBeGreaterThanOrEqual(0);
      expect(b.x + b.w).toBeLessThanOrEqual(390);
      expect(b.y + b.h).toBeLessThanOrEqual(740);
    }
  });
  it("janela de monitor grande continua alcançável em tela pequena", () => {
    expect(fitInArea({ x: 1800, y: 1000, w: 600, h: 400 }, { w: 1000, h: 700 })).toEqual({ x: 920, y: 672, w: 600, h: 400 });
  });
  it("puxar pela esquerda não empurra a borda direita", () => {
    const box = { x: 100, y: 100, w: 300, h: 200 };
    expect(resizeBox(box, "w", 500, 0, { w: 160, h: 100 })).toEqual({ x: 240, y: 100, w: 160, h: 200 });
    expect(resizeBox(box, "se", 10, 20, { w: 160, h: 100 })).toEqual({ x: 100, y: 100, w: 310, h: 220 });
  });
  it("lado a lado preenche a tela", () => {
    const wins = readWins({ w0: { ...raw, p: "notepad" }, w1: { ...raw, p: "paint" } });
    expect(arrange(wins, { w: 1000, h: 600 }, "tile").map((a) => a.box)).toEqual([{ x: 0, y: 0, w: 500, h: 600 }, { x: 500, y: 0, w: 500, h: 600 }]);
  });
});

describe("ícones", () => {
  it("respeita o lugar escolhido e não põe dois no mesmo", () => {
    const cells = layoutIcons(["a", "b", "c"], { b: { c: 0, r: 0 }, c: { c: 0, r: 0 } }, 5, 2);
    expect(cells.b).toEqual({ c: 0, r: 0 });
    expect(new Set(Object.values(cells).map((x) => `${x.c},${x.r}`)).size).toBe(3);
  });
  it("a Lixeira começa no canto de baixo, à direita", () => expect(layoutIcons(["a", "bin"], {}, 5, 4, "bin")).toEqual({ a: { c: 0, r: 0 }, bin: { c: 4, r: 3 } }));
  it("lugar fora desta tela volta para a fila", () => expect(layoutIcons(["a"], { a: { c: 30, r: 1 } }, 4, 6).a).toEqual({ c: 0, r: 0 }));
});
