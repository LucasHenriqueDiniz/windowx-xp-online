import { describe, expect, it, vi } from "vitest";
import { LocalBackend } from "./local";
import { getIn, NOW, setIn } from "./tree";

describe("árvore", () => {
  it("cria o caminho, apaga com null e some com ramo vazio, como o Firebase", () => {
    const a = setIn(null, ["win", "w0", "x"], 5, 0);
    expect(a).toEqual({ win: { w0: { x: 5 } } });
    expect(setIn(a, ["win", "w0", "x"], null, 0)).toBeNull();
  });
  it("não mexe no original e devolve o mesmo objeto se nada mudou", () => {
    const a = setIn(null, ["a", "b"], 1, 0);
    expect(setIn(a, ["a", "b"], 1, 0)).toBe(a);
    setIn(a, ["a", "c"], 2, 0);
    expect(a).toEqual({ a: { b: 1 } });
  });
  it("troca NOW pela hora e limpa nulos de dentro", () => {
    expect(setIn(null, ["w"], { at: NOW, x: null }, 99)).toEqual({ w: { at: 99 } });
  });
  it("lê caminho que não existe como null", () => expect(getIn({ a: 1 }, ["a", "b"])).toBeNull());
});

describe("LocalBackend", () => {
  it("avisa só quem olha para o que mudou", async () => {
    const b = new LocalBackend();
    const wins = vi.fn(), wall = vi.fn();
    b.watch("win", wins);
    b.watch("desk/wall", wall);
    await b.patch({ "win/w0/x": 1 });
    expect(wins).toHaveBeenCalledTimes(2);
    expect(wall).toHaveBeenCalledTimes(1);
  });
  it("conta filhos que entram, mudam e saem", async () => {
    const b = new LocalBackend();
    const log: string[] = [];
    b.watchChildren("s", { set: (k, v) => log.push(`${k}=${v}`), remove: (k) => log.push(`-${k}`) });
    await b.patch({ "s/001": "a", "s/000": "b" });
    await b.patch({ "s/001": "c" });
    await b.patch({ "s/000": null });
    expect(log).toEqual(["000=b", "001=a", "001=c", "-000"]);
  });
  it("claim não passa por cima", async () => {
    const b = new LocalBackend();
    expect(await b.claim("s/0", "eu")).toBe(true);
    expect(await b.claim("s/0", "outro")).toBe(false);
  });
});
