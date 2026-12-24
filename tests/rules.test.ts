import { readFileSync } from "node:fs";
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from "@firebase/rules-unit-testing";
import { get, ref, remove, serverTimestamp, set, update } from "firebase/database";
import { afterAll, beforeAll, beforeEach, describe, it } from "vitest";
import { WALLS } from "@/art/Wallpaper";
import { DESKTOP_ICONS, PROGRAMS, type ProgramId } from "@/desktop/programs";
import { closePatch, editPatch, openPatch } from "@/desktop/windows";
import { encodeStroke } from "@/programs/strokes";
import { NOW } from "@/sync/tree";

/** O que cada pessoa pode e não pode fazer no banco. Roda contra o emulador, nunca contra o banco de verdade. */
let env: RulesTestEnvironment;
const ROOM = "abcdefgh2345";
const PLAZA = "rooms/praca";
const FRIENDS = `rooms/${ROOM}`;
const box = { x: 10, y: 10, w: 200, h: 200 };
const me = { n: "42", a: 0, c: 1, x: 0, y: 0, o: "d", d: false, at: NOW, m: NOW };

const as = (uid: string | null) => (uid ? env.authenticatedContext(uid) : env.unauthenticatedContext()).database();
const patch = (uid: string | null, root: string, values: object) => update(ref(as(uid), root), values);
/** Abrir uma janela do jeito que o site faz: com o carimbo de "acabei de abrir uma". */
const open = (uid: string, root: string, slot: string, p: ProgramId, v = "") => patch(uid, root, { ...openPatch(slot, p, uid, box, 1, v), [`people/${uid}/w`]: NOW });
const admin = (path: string, value: unknown) => env.withSecurityRulesDisabled((c) => set(ref(c.database(), path), value).then(() => {}));
/** Janela já aberta, sem passar pelas regras. */
const already = (root: string, slot: string, p: ProgramId) => admin(`${root}/win/${slot}`, { p, ...box, s: "n", z: 1, t: 1, by: "ana", at: 1 });
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

beforeAll(async () => {
  const [host, port] = (process.env.FIREBASE_DATABASE_EMULATOR_HOST ?? "127.0.0.1:9000").split(":");
  env = await initializeTestEnvironment({ projectId: "demo-xp", database: { rules: readFileSync("database.rules.json", "utf8"), host, port: Number(port) } });
});
afterAll(() => env.cleanup());
beforeEach(async () => {
  await env.clearDatabase();
  await admin(`${FRIENDS}/meta`, { by: "dona", at: 1 });
  for (const root of [PLAZA, FRIENDS]) for (const uid of ["ana", "bia"]) await admin(`${root}/people/${uid}`, { ...me, at: 1, m: 1 });
});

describe("quem não entrou", () => {
  it("não lê nem escreve nada", async () => {
    await assertFails(get(ref(as(null), PLAZA)));
    await assertFails(patch(null, PLAZA, openPatch("w0", "calc", "x", box, 1)));
  });
});

describe("fora das salas", () => {
  it("nenhum outro caminho existe", async () => {
    for (const path of ["", "desktop", "system", "cursors/ana", "desktop-events/a", "rooms", "rooms/x"]) {
      await assertFails(get(path ? ref(as("ana"), path) : ref(as("ana"))));
      await assertFails(set(ref(as("ana"), path || "lixo"), { a: 1 }));
    }
  });
  it("não dá para apagar a praça", async () => assertFails(remove(ref(as("ana"), PLAZA))));
});

describe("janelas", () => {
  it("abrir, mover, trocar o que está dentro e fechar", async () => {
    await assertSucceeds(open("ana", PLAZA, "w0", "computer", "6"));
    await assertSucceeds(patch("bia", PLAZA, editPatch("w0", "bia", { x: 90.4, y: 12, z: NOW })));
    await assertSucceeds(patch("bia", PLAZA, editPatch("w0", "bia", { s: "m", v: "2" })));
    await assertSucceeds(patch("bia", PLAZA, editPatch("w0", "bia", { v: null })));
    await assertSucceeds(patch("ana", PLAZA, closePatch("w0")));
  });
  it("todo programa abre para todos, e nenhum que não existe", async () => {
    for (const [i, id] of (Object.keys(PROGRAMS) as ProgramId[]).entries()) {
      await admin(`${PLAZA}/people/ana/w`, 1);
      await assertSucceeds(open("ana", PLAZA, `w${i}`, id));
    }
    await admin(`${PLAZA}/people/ana/w`, 1);
    await assertFails(open("ana", PLAZA, "w15", "virus" as ProgramId));
  });
  it("o que está dentro vai só em números", async () => {
    await assertSucceeds(open("ana", PLAZA, "w0", "notepad", "1,20"));
    await assertFails(patch("ana", PLAZA, editPatch("w0", "ana", { v: "oi" })));
    await assertFails(patch("ana", PLAZA, editPatch("w0", "ana", { v: "1".repeat(61) })));
  });
  it("ninguém abre sem estar no computador, nem duas de uma vez, nem sem parar", async () => {
    await assertFails(patch("ana", PLAZA, openPatch("w0", "calc", "ana", box, 1)));
    await assertFails(open("intruso", PLAZA, "w0", "calc"));
    await assertSucceeds(open("ana", PLAZA, "w0", "calc"));
    await assertFails(open("ana", PLAZA, "w1", "calc"));
    await wait(400);
    await assertSucceeds(open("ana", PLAZA, "w1", "calc"));
  });
  it("ninguém abre por cima da janela de outra pessoa", async () => {
    await assertSucceeds(open("ana", PLAZA, "w0", "calc"));
    await assertFails(patch("bia", PLAZA, { ...openPatch("w0", "mines", "bia", box, 2), "people/bia/w": NOW }));
    await assertSucceeds(patch("bia", PLAZA, closePatch("w0")));
    await assertSucceeds(open("bia", PLAZA, "w0", "mines"));
  });
  it("uma janela não vira outro programa", async () => {
    await assertSucceeds(open("ana", PLAZA, "w0", "calc"));
    await assertFails(patch("bia", PLAZA, { ...editPatch("w0", "bia", {}), "win/w0/p": "cmd" }));
  });
  it("no Campo Minado vale o primeiro clique de quem chegou antes", async () => {
    await already(PLAZA, "w0", "mines");
    await assertSucceeds(patch("ana", PLAZA, { "app/w0/mines": { seed: 1, lvl: 0 } }));
    await assertSucceeds(patch("ana", PLAZA, { "app/w0/mines/first": 3, "app/w0/mines/t0": NOW, "app/w0/mines/o/3": 1 }));
    await assertFails(patch("bia", PLAZA, { "app/w0/mines/first": 9, "app/w0/mines/t0": NOW, "app/w0/mines/o/9": 1 }));
    await assertSucceeds(patch("bia", PLAZA, { "app/w0/mines": { seed: 2, lvl: 0 } }));
    await assertSucceeds(patch("bia", PLAZA, { "app/w0/mines/first": 9 }));
  });
  it("clique de um jogo que já acabou não cai no novo, e o relógio para uma vez só", async () => {
    await already(PLAZA, "w0", "mines");
    await admin(`${PLAZA}/app/w0/mines`, { seed: 7, lvl: 0 });
    await assertFails(patch("ana", PLAZA, { "app/w0/mines/o/3": 1, "app/w0/mines/g": 6 }));
    await assertFails(patch("ana", PLAZA, { "app/w0/mines/t1": NOW, "app/w0/mines/g": 6 }));
    await assertSucceeds(patch("ana", PLAZA, { "app/w0/mines/o/3": 1, "app/w0/mines/g": 7 }));
    await assertSucceeds(patch("ana", PLAZA, { "app/w0/mines/t1": NOW, "app/w0/mines/g": 7 }));
    await wait(5);
    await assertFails(patch("bia", PLAZA, { "app/w0/mines/t1": NOW, "app/w0/mines/g": 7 }));
    await assertSucceeds(patch("bia", PLAZA, { "app/w0/mines": { seed: 8, lvl: 1 } }));
  });
  it("só existem 16 lugares", async () => {
    await assertFails(open("ana", PLAZA, "w16", "calc"));
    await assertFails(open("ana", PLAZA, "xx", "calc"));
  });
  it("não dá para assinar por outra pessoa, mentir a hora nem mandar campo a mais", async () => {
    const stamp = { "people/ana/w": NOW };
    await assertFails(patch("ana", PLAZA, { ...openPatch("w0", "calc", "bia", box, 1), ...stamp }));
    await assertFails(patch("ana", PLAZA, { "win/w0": { p: "calc", ...box, s: "n", z: NOW, t: 1, by: "ana", at: 5 }, ...stamp }));
    await assertFails(patch("ana", PLAZA, { "win/w0": { p: "calc", ...box, s: "n", z: NOW, t: 1, by: "ana", at: NOW, x9: "lixo" }, ...stamp }));
    await assertFails(patch("ana", PLAZA, { ...openPatch("w0", "calc", "ana", { ...box, w: 99999 }, 1), ...stamp }));
  });
});

describe("reinício do Windows de todos", () => {
  const reset = (uid: string, k = 2) => patch(uid, PLAZA, { world: { at: NOW, k, by: uid }, win: null, app: null, icons: null, desk: null, ink: null });

  it("uma pessoa derruba para todos, mas só uma vez a cada 5 minutos", async () => {
    await assertSucceeds(open("ana", PLAZA, "w0", "calc"));
    await assertSucceeds(reset("bia"));
    await assertFails(reset("ana"));
    await admin(`${PLAZA}/world/at`, Date.now() - 301_000);
    await assertSucceeds(reset("ana", 0));
  });
  it("não dá para zerar o relógio e deixar a bagunça", async () => {
    await assertSucceeds(open("ana", PLAZA, "w0", "calc"));
    await assertFails(patch("bia", PLAZA, { world: { at: NOW, k: 1, by: "bia" } }));
    await assertFails(patch("bia", PLAZA, { world: { at: NOW, k: 1, by: "bia" }, win: null, icons: null, desk: null, ink: null, "app/w0/calc": "1|0||0" }));
    await assertSucceeds(reset("bia"));
  });
  it("sem reiniciar, ninguém limpa tudo de uma vez", async () => {
    await assertSucceeds(open("ana", PLAZA, "w0", "calc"));
    await admin(`${PLAZA}/world`, { at: Date.now() - 1000, k: 0, by: "bia" });
    await admin(`${PLAZA}/desk`, { wall: "azul", by: "ana", at: 1 });
    for (const what of ["win", "desk"]) await assertFails(patch("ana", PLAZA, { [what]: null }));
    await assertFails(patch("ana", PLAZA, { world: null }));
    await assertFails(patch("ana", PLAZA, { world: { at: NOW, k: 9, by: "ana" } }));
    await assertFails(patch("ana", PLAZA, { world: { at: NOW, k: 1, by: "bia" } }));
  });
  it("sala de amigos não tem isso", async () => assertFails(patch("ana", FRIENDS, { world: { at: NOW, k: 1, by: "ana" } })));
});

describe("conteúdo", () => {
  it("na praça ninguém consegue publicar texto nem link", async () => {
    for (const [slot, p] of [["w0", "notepad"], ["w1", "browser"], ["w2", "paint"], ["w3", "calc"]] as const) await already(PLAZA, slot, p);
    await assertFails(patch("ana", PLAZA, { "app/w0/text": "ofensa" }));
    await assertFails(patch("ana", PLAZA, { "app/w1/url": "https://exemplo.com" }));
    await assertFails(patch("ana", PLAZA, { "app/w2/strokes/000": "oi, tudo bem?" }));
    await assertFails(patch("ana", PLAZA, { "ink/ana": "oi" }));
    await assertFails(patch("ana", PLAZA, { "app/w3/calc": "texto qualquer" }));
    await assertFails(patch("ana", PLAZA, { "app/w0/outro": "x" }));
  });
  it("não dá para guardar nada num lugar sem a janela do programa aberta", async () => {
    await already(PLAZA, "w1", "calc");
    for (const slot of ["w0", "w1"]) {
      await assertFails(patch("ana", PLAZA, { [`app/${slot}/strokes/000`]: "0,0,0,1,1" }));
      await assertFails(patch("ana", PLAZA, { [`app/${slot}/mines`]: { seed: 1, lvl: 0 } }));
    }
    await assertFails(patch("ana", FRIENDS, { "app/w0/text": "oi" }));
  });
  it("na sala de amigos pode, com tamanho limitado", async () => {
    await already(FRIENDS, "w0", "notepad");
    await already(FRIENDS, "w1", "browser");
    await assertSucceeds(patch("ana", FRIENDS, { "app/w0/text": "a".repeat(4000) }));
    await assertFails(patch("ana", FRIENDS, { "app/w0/text": "a".repeat(4001) }));
    await assertSucceeds(patch("ana", FRIENDS, { "app/w1/url": "https://web.archive.org/web/20020615if_/http://uol.com.br/" }));
    await assertFails(patch("ana", FRIENDS, { "app/w1/url": "javascript:alert(1)" }));
  });
  it("o Paint aceita só traços em números, em qualquer sala, e cabe o maior deles", async () => {
    for (const root of [PLAZA, FRIENDS]) {
      await already(root, "w2", "paint");
      const longest = encodeStroke({ tool: "round", color: 27, width: 3, points: Array.from({ length: 95 }, () => [-50, 450]) });
      await assertSucceeds(patch("ana", root, { "app/w2/strokes/000": "1,16,2,1,1,-5,30", "app/w2/strokes/999": longest }));
      await assertFails(patch("ana", root, { "app/w2/strokes/1000": "0,0,0,1,1" }));
      await assertFails(patch("ana", root, { "app/w2/strokes/001": "<script>" }));
      await assertFails(patch("ana", root, { "app/w2/strokes/001": "1".repeat(901) }));
      await assertSucceeds(patch("bia", root, { "app/w2/strokes": null }));
    }
  });
  it("cada um só mostra o próprio rascunho", async () => {
    await assertSucceeds(patch("ana", PLAZA, { "ink/ana": "3,1,16,2,1,1" }));
    await assertFails(patch("bia", PLAZA, { "ink/ana": "3,1,16,2,1,1" }));
    await assertFails(patch("ana", PLAZA, { "ink/ana": "1".repeat(301) }));
    await assertSucceeds(patch("ana", PLAZA, { "ink/ana": null }));
  });
  it("calculadora e campo minado funcionam na praça", async () => {
    await already(PLAZA, "w0", "calc");
    await already(PLAZA, "w1", "mines");
    await assertSucceeds(patch("ana", PLAZA, { "app/w0/calc": "12.5|3|+|0" }));
    await assertSucceeds(patch("ana", PLAZA, { "app/w1/mines": { seed: 4294967295, lvl: 2 } }));
    await assertSucceeds(patch("bia", PLAZA, { "app/w1/mines/first": 10, "app/w1/mines/t0": NOW, "app/w1/mines/o/10": 1 }));
    await assertSucceeds(patch("bia", PLAZA, { "app/w1/mines/f/11": 1 }));
    await assertSucceeds(patch("ana", PLAZA, { "app/w1/mines/f/11": null }));
    await assertFails(patch("ana", PLAZA, { "app/w1/mines/o/abc": 1 }));
    await assertFails(patch("ana", PLAZA, { "app/w1/mines/o/1": "x" }));
  });
});

describe("pessoas", () => {
  it("cada um mexe só na própria linha", async () => {
    await assertSucceeds(patch("ana", PLAZA, { "people/ana": me }));
    await assertSucceeds(patch("ana", PLAZA, { "people/ana/x": 500, "people/ana/y": 20, "people/ana/o": "w3", "people/ana/d": true, "people/ana/at": NOW }));
    await assertSucceeds(patch("ana", PLAZA, { "people/ana/o": "w15c" }));
    for (const o of ["w16", "w3x", "dc", "w3cc", "http"]) await assertFails(patch("ana", PLAZA, { "people/ana/o": o }));
    await assertFails(patch("bia", PLAZA, { "people/ana/x": 1 }));
    await assertFails(patch("bia", PLAZA, { "people/ana": null }));
    await assertSucceeds(patch("ana", PLAZA, { "people/ana": null }));
  });
  it("na praça o nome é um número; na sala de amigos é livre até 20 letras", async () => {
    await assertFails(patch("ana", PLAZA, { "people/ana": { ...me, n: "palavrão" } }));
    await assertSucceeds(patch("ana", FRIENDS, { "people/ana": { ...me, n: "Ana Clara" } }));
    await assertFails(patch("ana", FRIENDS, { "people/ana": { ...me, n: "a".repeat(21) } }));
  });
  it("linha esquecida qualquer um limpa", async () => {
    await env.withSecurityRulesDisabled((c) => set(ref(c.database(), `${PLAZA}/people/velha`), { ...me, at: Date.now() - 120_000, m: 1 }).then(() => {}));
    await assertSucceeds(patch("ana", PLAZA, { "people/velha": null }));
  });
});

describe("conversa", () => {
  const say = (uid: string, root: string, i: number, extra: object, n = "42") =>
    patch(uid, root, { [`chat/${i}`]: { by: uid, n, a: 0, at: serverTimestamp(), ...extra }, [`people/${uid}/m`]: NOW, [`people/${uid}/at`]: NOW });

  it("na praça só frase pronta e chamar atenção", async () => {
    await assertFails(say("ana", PLAZA, 0, { k: "t", v: "texto livre" }));
    await assertFails(say("ana", PLAZA, 0, { k: "c", v: "com espaço" }));
    await assertSucceeds(say("ana", PLAZA, 0, { k: "c", v: "oi" }));
    await assertFails(say("ana", PLAZA, 1, { k: "n" })); // rápido demais
    await wait(800);
    await assertSucceeds(say("ana", PLAZA, 1, { k: "n" }));
  });
  it("não dá para falar em nome de outro, sem estar na sala, nem fora dos 40 lugares", async () => {
    await assertFails(say("caio", FRIENDS, 0, { k: "t", v: "oi" }));
    await patch("ana", FRIENDS, { "people/ana": { ...me, n: "Ana" } });
    await wait(800);
    await assertFails(say("ana", FRIENDS, 0, { k: "t", v: "oi", by: "bia" }, "Ana"));
    await assertFails(say("ana", FRIENDS, 0, { k: "t", v: "oi" }, "Bia"));
    await assertFails(say("ana", FRIENDS, 40, { k: "t", v: "oi" }, "Ana"));
    await assertFails(say("ana", FRIENDS, 0, { k: "t", v: "x".repeat(241) }, "Ana"));
    await assertSucceeds(say("ana", FRIENDS, 0, { k: "t", v: "oi <b>gente</b>" }, "Ana"));
  });
});

describe("salas de amigos", () => {
  const other = "zzzzzzzz2222";
  it("criar a sala, e uma só por conta", async () => {
    await assertFails(set(ref(as("ana"), `rooms/${other}/meta`), { by: "ana", at: NOW }));
    await assertSucceeds(set(ref(as("ana"), "owners/ana"), other));
    await assertSucceeds(update(ref(as("ana"), `rooms/${other}/meta`), { by: "ana", at: NOW }));
    await assertFails(set(ref(as("ana"), "owners/ana"), "yyyyyyyy3333"));
    await assertFails(set(ref(as("bia"), "owners/ana"), "yyyyyyyy3333"));
  });
  it("não dá para escrever em sala que não foi criada", async () => assertFails(open("ana", `rooms/${other}`, "w0", "calc")));
  it("só a dona apaga", async () => {
    await assertFails(remove(ref(as("ana"), FRIENDS)));
    await assertSucceeds(remove(ref(as("dona"), FRIENDS)));
  });
});

describe("papel de parede e ícones", () => {
  it("só os da lista, e sem trocar sem parar", async () => {
    await assertFails(patch("ana", PLAZA, { desk: { wall: "https://exemplo.com/x.jpg", by: "ana", at: NOW } }));
    for (const wall of WALLS) {
      await admin(`${PLAZA}/desk`, null);
      await assertSucceeds(patch("ana", PLAZA, { desk: { wall: wall.id, by: "ana", at: NOW } }));
    }
    await assertFails(patch("ana", PLAZA, { desk: { wall: "azul", by: "ana", at: NOW } }));
  });
  it("ícones mudam de lugar e vão para a lixeira, mas só os que existem", async () => {
    for (const { id } of DESKTOP_ICONS) await assertSucceeds(patch("ana", PLAZA, { [`icons/${id}`]: { c: 44, r: 2, x: 1 } }));
    await assertFails(patch("ana", PLAZA, { "icons/abcdef": { c: 1, r: 2 } }));
    await assertFails(patch("ana", PLAZA, { "icons/paint": { c: 1000, r: 2 } }));
    await assertFails(patch("ana", PLAZA, { "icons/paint": { c: 1, r: 2, x: 5 } }));
    await assertSucceeds(patch("ana", PLAZA, { icons: null }));
  });
});
