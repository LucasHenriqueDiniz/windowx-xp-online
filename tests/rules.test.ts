import { readFileSync } from "node:fs";
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from "@firebase/rules-unit-testing";
import { get, ref, remove, serverTimestamp, set, update } from "firebase/database";
import { afterAll, beforeAll, beforeEach, describe, it } from "vitest";
import { closePatch, editPatch, openPatch } from "@/desktop/windows";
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
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

beforeAll(async () => {
  const [host, port] = (process.env.FIREBASE_DATABASE_EMULATOR_HOST ?? "127.0.0.1:9000").split(":");
  env = await initializeTestEnvironment({ projectId: "demo-xp", database: { rules: readFileSync("database.rules.json", "utf8"), host, port: Number(port) } });
});
afterAll(() => env.cleanup());
beforeEach(async () => {
  await env.clearDatabase();
  await env.withSecurityRulesDisabled((c) => set(ref(c.database(), `${FRIENDS}/meta`), { by: "dona", at: 1 }).then(() => {}));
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
  it("abrir, mover e fechar do jeito que o site faz", async () => {
    await assertSucceeds(patch("ana", PLAZA, openPatch("w0", "calc", "ana", box, Date.now())));
    await assertSucceeds(patch("bia", PLAZA, editPatch("w0", "bia", { x: 90.4, y: 12, z: NOW })));
    await assertSucceeds(patch("bia", PLAZA, editPatch("w0", "bia", { s: "m" })));
    await assertSucceeds(patch("ana", PLAZA, closePatch("w0")));
  });
  it("ninguém abre por cima da janela de outra pessoa", async () => {
    await assertSucceeds(patch("ana", PLAZA, openPatch("w0", "calc", "ana", box, 1)));
    await assertFails(patch("bia", PLAZA, openPatch("w0", "mines", "bia", box, 2)));
    await assertSucceeds(patch("bia", PLAZA, closePatch("w0")));
    await assertSucceeds(patch("bia", PLAZA, openPatch("w0", "mines", "bia", box, 2)));
  });
  it("no Campo Minado vale o primeiro clique de quem chegou antes", async () => {
    await assertSucceeds(patch("ana", PLAZA, { "app/w0/mines": { seed: 1, lvl: 0 } }));
    await assertSucceeds(patch("ana", PLAZA, { "app/w0/mines/first": 3, "app/w0/mines/t0": NOW, "app/w0/mines/o/3": 1 }));
    await assertFails(patch("bia", PLAZA, { "app/w0/mines/first": 9, "app/w0/mines/t0": NOW, "app/w0/mines/o/9": 1 }));
    await assertSucceeds(patch("bia", PLAZA, { "app/w0/mines": { seed: 2, lvl: 0 } }));
    await assertSucceeds(patch("bia", PLAZA, { "app/w0/mines/first": 9 }));
  });
  it("só os ícones que existem mudam de lugar", async () => {
    await assertSucceeds(patch("ana", PLAZA, { "icons/paint": { c: 44, r: 2 } }));
    await assertFails(patch("ana", PLAZA, { "icons/abcdef": { c: 1, r: 2 } }));
    await assertFails(patch("ana", PLAZA, { "icons/paint": { c: 1000, r: 2 } }));
  });
  it("só existem 16 lugares", async () => {
    await assertFails(patch("ana", PLAZA, openPatch("w16", "calc", "ana", box, 1)));
    await assertFails(patch("ana", PLAZA, openPatch("xx", "calc", "ana", box, 1)));
  });
  it("não aceita programa inventado, medida absurda, campo a mais nem nome dos outros", async () => {
    const good = openPatch("w0", "calc", "ana", box, 1)["win/w0"] as object;
    for (const bad of [{ p: "virus" }, { x: 1e9 }, { w: 5 }, { x: "a" }, { s: "explode" }, { extra: 1 }, { by: "bia" }, { z: 9e15 }, { at: 1 }]) {
      await assertFails(patch("ana", PLAZA, { "win/w0": { ...good, ...bad } }));
    }
  });
  it("na praça não há programa de texto ou desenho livre; na sala de amigos há", async () => {
    for (const p of ["notepad", "paint", "browser"] as const) {
      await assertFails(patch("ana", PLAZA, openPatch("w0", p, "ana", box, 1)));
      await assertSucceeds(patch("ana", FRIENDS, openPatch("w0", p, "ana", box, 1)));
    }
  });
});

describe("conteúdo", () => {
  it("na praça ninguém consegue publicar texto, link ou desenho", async () => {
    await assertFails(patch("ana", PLAZA, { "app/w0/text": "ofensa" }));
    await assertFails(patch("ana", PLAZA, { "app/w0/url": "https://exemplo.com" }));
    await assertFails(patch("ana", PLAZA, { "app/w0/strokes/000": "p,000000,2,1,1" }));
    await assertFails(patch("ana", PLAZA, { "app/w0/calc": "texto qualquer" }));
    await assertFails(patch("ana", PLAZA, { "app/w0/outro": "x" }));
  });
  it("na sala de amigos pode, com tamanho limitado", async () => {
    await assertSucceeds(patch("ana", FRIENDS, { "app/w0/text": "a".repeat(4000) }));
    await assertFails(patch("ana", FRIENDS, { "app/w0/text": "a".repeat(4001) }));
    await assertSucceeds(patch("ana", FRIENDS, { "app/w1/url": "https://web.archive.org/web/20020615if_/http://uol.com.br/" }));
    await assertFails(patch("ana", FRIENDS, { "app/w1/url": "javascript:alert(1)" }));
    await assertSucceeds(patch("ana", FRIENDS, { "app/w2/strokes/000": "p,000000,2,1,1,-5,30" }));
    await assertFails(patch("ana", FRIENDS, { "app/w2/strokes/600": "p,000000,2,1,1" }));
    await assertFails(patch("ana", FRIENDS, { "app/w2/strokes/001": "<script>" }));
    await assertSucceeds(patch("ana", FRIENDS, { "app/w2/strokes": null }));
  });
  it("calculadora e campo minado funcionam na praça", async () => {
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
    await patch("ana", PLAZA, { "people/ana": me });
    await wait(800);
    await assertFails(say("ana", PLAZA, 0, { k: "t", v: "texto livre" }));
    await assertFails(say("ana", PLAZA, 0, { k: "c", v: "com espaço" }));
    await assertSucceeds(say("ana", PLAZA, 0, { k: "c", v: "oi" }));
    await assertFails(say("ana", PLAZA, 1, { k: "n" })); // rápido demais
    await wait(800);
    await assertSucceeds(say("ana", PLAZA, 1, { k: "n" }));
  });
  it("não dá para falar em nome de outro, sem estar na sala, nem fora dos 40 lugares", async () => {
    await assertFails(say("ana", FRIENDS, 0, { k: "t", v: "oi" }));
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
  it("não dá para escrever em sala que não foi criada", async () => assertFails(patch("ana", `rooms/${other}`, openPatch("w0", "calc", "ana", box, 1))));
  it("só a dona apaga", async () => {
    await assertFails(remove(ref(as("ana"), FRIENDS)));
    await assertSucceeds(remove(ref(as("dona"), FRIENDS)));
  });
});

describe("papel de parede e ícones", () => {
  it("só os da lista, e sem trocar sem parar", async () => {
    await assertFails(patch("ana", PLAZA, { desk: { wall: "https://exemplo.com/x.jpg", by: "ana", at: NOW } }));
    await assertSucceeds(patch("ana", PLAZA, { desk: { wall: "reef", by: "ana", at: NOW } }));
    await assertFails(patch("ana", PLAZA, { desk: { wall: "city", by: "ana", at: NOW } }));
    await assertSucceeds(patch("ana", PLAZA, { "icons/paint": { c: 3, r: 2 } }));
    await assertFails(patch("ana", PLAZA, { "icons/paint": { c: 3, r: 2000 } }));
    await assertSucceeds(patch("ana", PLAZA, { icons: null }));
  });
});
