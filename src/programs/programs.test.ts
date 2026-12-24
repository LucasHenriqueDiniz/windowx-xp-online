import { describe, expect, it } from "vitest";
import { decode, encode, press, ZERO } from "./calc";
import { programFor } from "./launch";
import { chord, LEVELS, placeMines, readGame, solve } from "./mines";
import { decodeStroke, encodeStroke } from "./strokes";

const type = (keys: string) => keys.split(" ").reduce(press, ZERO).show;

describe("calculadora", () => {
  it.each([
    ["2 + 3 =", "5"], ["2 + 3 * 4 =", "20"], [". 1 + . 2 =", "0.3"], ["9 sqrt", "3"], ["5 0 + 1 0 % =", "55"],
    ["8 / 0 =", "e"], ["8 / 0 = 7", "7"], ["1 2 back", "1"], ["5 neg + 2 =", "-3"], ["6 + - 2 =", "4"], ["4 inv", "0.25"], ["1 . . 5", "1.5"],
  ])("%s dá %s", (keys, show) => expect(type(keys)).toBe(show));
  it("vai e volta pela rede, dentro do que as regras aceitam", () => {
    let c = ZERO;
    for (const k of "1 2 . 5 * 3 = - 4 / 7 = neg inv".split(" ")) {
      c = press(c, k);
      expect(encode(c)).toMatch(/^[0-9.e|+*/-]{1,60}$/);
      expect(encode(decode(encode(c)))).toBe(encode(c));
    }
  });
  it("lixo vira zero", () => expect(decode("<b>|x|?")).toEqual(ZERO));
});

describe("campo minado", () => {
  it("todo mundo sorteia o mesmo tabuleiro, e o primeiro clique abre espaço", () => {
    for (const lvl of [0, 1, 2] as const) for (let seed = 0; seed < 40; seed++) {
      const first = (seed * 37) % (LEVELS[lvl].cols * LEVELS[lvl].rows);
      const mines = placeMines(seed, lvl, first);
      expect(mines.size).toBe(LEVELS[lvl].mines);
      expect(placeMines(seed, lvl, first)).toEqual(mines);
      const b = solve(readGame({ seed, lvl, first, o: { [first]: 1 } })!);
      expect(b.boom).toBeNull();
      expect(b.numbers[first]).toBe(0);
      expect(b.open.size).toBeGreaterThan(3);
    }
  });
  it("abrir tudo ganha; abrir bomba perde", () => {
    const base = { seed: 7, lvl: 0, first: 40 };
    const mines = placeMines(7, 0, 40);
    const all = Object.fromEntries(Array.from({ length: 81 }, (_, i) => i).filter((i) => !mines.has(i)).map((i) => [i, 1]));
    expect(solve(readGame({ ...base, o: all })!).won).toBe(true);
    const bomb = [...mines][0];
    expect(solve(readGame({ ...base, o: { [bomb]: 1 } })!)).toMatchObject({ boom: bomb, won: false });
  });
  it("lê as casas também quando o Firebase devolve lista", () => expect(readGame({ seed: 1, lvl: 0, first: 0, o: [1, null, 1] as never })!.opened).toEqual([0, 2]));
  it("clique no número só abre os vizinhos com todas as bandeiras", () => {
    const game = readGame({ seed: 7, lvl: 0, first: 40, o: { 40: 1 } })!;
    const board = solve(game);
    const edge = [...board.open].find((i) => board.numbers[i] > 0)!;
    expect(chord(game, board, edge)).toEqual([]);
  });
});

describe("traços do Paint", () => {
  it("vão e voltam", () => {
    const s = { tool: "brush" as const, color: "#ff7f27", width: 7, points: [[1, 2], [30, -4]] as [number, number][] };
    expect(encodeStroke(s)).toBe("b,ff7f27,7,1,2,30,-4");
    expect(decodeStroke(encodeStroke(s))).toEqual(s);
  });
  it("o maior traço cabe no limite do banco", () => {
    const points = Array.from({ length: 95 }, () => [-100, -100] as [number, number]);
    expect(encodeStroke({ tool: "eraser", color: "#ffffff", width: 12, points }).length).toBeLessThanOrEqual(1000);
  });
  it.each(["", "x,ff0000,2,1,1", "p,vermelho,2,1,1", "p,ff0000,999,1,1", "p,ff0000,2,a,b", 5, null])("recusa %s", (raw) => expect(decodeStroke(raw)).toBeNull());
});

it("Executar entende os nomes de sempre", () => {
  expect(programFor("WINMINE.exe")).toBe("mines");
  expect(programFor(" mspaint ")).toBe("paint");
  expect(programFor("con/con")).toBe("crash");
  expect(programFor("constructor")).toBeNull();
});
