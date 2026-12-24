/**
 * Teste no navegador, com gente de verdade no mesmo Windows: duas pessoas no computador e uma no celular.
 * Roda dentro do emulador (`npm run test:e2e`) e nunca fala com o banco de verdade.
 */
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import { serve } from "./serve.mjs";

const OUT = "test-results";
const DB = `http://${process.env.FIREBASE_DATABASE_EMULATOR_HOST ?? "127.0.0.1:9000"}`;
const NS = "demo-xp-default-rtdb";

const server = process.env.E2E_URL ? null : await serve(4621, "127.0.0.1");
const SITE = process.env.E2E_URL ?? "http://localhost:4621/";

const admin = (path, method = "GET", body) =>
  fetch(`${DB}/${path}.json?ns=${NS}`, { method, headers: { Authorization: "Bearer owner" }, body: body === undefined ? undefined : JSON.stringify(body) }).then((r) => r.json());

const browser = await chromium.launch({ args: ["--mute-audio", "--disable-features=LocalNetworkAccessChecks"] });
const problems = [];
const passed = [];

async function person(name, options = {}) {
  const context = await browser.newContext({ locale: "pt-BR", viewport: { width: 1366, height: 768 }, ...options });
  await context.route((url) => /(firebaseio|googleapis)\.com$|firebasedatabase\.app$/.test(url.hostname), (r) => {
    problems.push(`${name} tentou falar com o Firebase de verdade: ${new URL(r.request().url()).host}`);
    return r.abort();
  });
  // Cabo de rede de mentira, para testar a conexão que cai.
  const cable = { up: true, sockets: new Set() };
  await context.routeWebSocket(/\.ws\?/, (ws) => {
    if (!cable.up) return void ws.close();
    const far = ws.connectToServer();
    cable.sockets.add(ws);
    ws.onMessage((m) => cable.up && far.send(m));
    far.onMessage((m) => cable.up && ws.send(m));
  });
  context.setDefaultTimeout(15000);
  const page = await context.newPage();
  page.on("pageerror", (e) => problems.push(`${name}: ${e.message}`));
  page.on("console", (m) => m.type() === "error" && !/WebSocket|ERR_|Failed to load|unload is not allowed/.test(m.text()) && problems.push(`${name} console: ${m.text().slice(0, 300)}`));
  await page.addInitScript(() => sessionStorage.setItem("xp-online:on", "1"));
  page.cable = cable;
  page.who = name;
  return page;
}

async function check(what, work) {
  try {
    await work();
    passed.push(what);
    console.log(`  ok  ${what}`);
  } catch (e) {
    problems.push(`${what}: ${String(e.message).split("\n").slice(0, 3).join(" ")}`);
    console.log(`FALHA ${what}\n      ${String(e.message).split("\n")[0]}`);
    for (const c of browser.contexts()) for (const p of c.pages()) await p.screenshot({ path: `${OUT}/falha-${problems.length}-${p.who}.png` }).catch(() => {});
  }
}
const until = async (test, ms = 8000) => {
  const end = Date.now() + ms;
  for (;;) {
    if (await test()) return;
    if (Date.now() > end) throw new Error(`não aconteceu em ${ms} ms: ${test}`);
    await new Promise((r) => setTimeout(r, 80));
  }
};
const shot = (page, file) => page.screenshot({ path: `${OUT}/${file}.png` });
const boxOf = (page, sel) => page.locator(sel).boundingBox();
const open = async (page, icon, id = icon) => {
  const at = page.locator(`[data-icon=${icon}]`);
  await (page.phone ? at.tap() : at.dblclick());
  await page.waitForSelector(`[data-program=${id}] .body > :not(.loading)`);
};
const close = async (page, id) => {
  await page.locator(`[data-program=${id}] .b-close`).first().click();
  await until(async () => (await page.locator(`[data-program=${id}]`).count()) === 0);
};
const ready = (page) => page.waitForSelector(".taskbar");
/** Aperta uma tecla da calculadora pelo que está escrito nela. */
const key = (page, label) => page.locator("[data-program=calc] .body button").filter({ hasText: new RegExp(`^${label.replace(/[*+./]/g, "\\$&")}$`) }).click();
/** Resumo do desenho: se dois navegadores dão o mesmo número, o papel está igual ponto a ponto. */
const drawing = (page) => page.evaluate(() => {
  const c = document.querySelector(".paint canvas");
  const d = new Uint32Array(c.getContext("2d").getImageData(0, 0, c.width, c.height).data.buffer);
  let sum = 0, ink = 0;
  for (const dot of d) { sum = (Math.imul(sum, 31) + dot) >>> 0; if (dot !== 0xffffffff) ink++; }
  return { sum, ink };
});
const sameDrawing = (...pages) => until(async () => new Set((await Promise.all(pages.map(drawing))).map((d) => d.sum)).size === 1);
const draw = async (page, points) => {
  const at = await boxOf(page, ".paint canvas"), scale = at.width / 640;
  await page.mouse.move(at.x + points[0][0] * scale, at.y + points[0][1] * scale);
  await page.mouse.down();
  for (const [x, y] of points.slice(1)) await page.mouse.move(at.x + x * scale, at.y + y * scale, { steps: 2 });
  await page.mouse.up();
};
const circle = (x, y, r) => Array.from({ length: 25 }, (_, i) => [x + Math.cos(i / 4) * r, y + Math.sin(i / 4) * r]);
await mkdir(OUT, { recursive: true });
await admin("", "PUT", null);

console.log("Endereços");
await check("robots, mapa do site e página que não existe", async () => {
  if (process.env.E2E_URL) return;
  const seen = await Promise.all(["robots.txt", "sitemap.xml", "nao-existe"].map(async (p) => { const r = await fetch(SITE + p); return [r.status, (await r.text()).slice(0, 9)].join(" "); }));
  if (seen[0] !== "200 User-Agen" || !seen[1].startsWith("200 <?xml") || !seen[2].startsWith("404 <!DOCTYPE".slice(0, 12))) throw new Error(seen.join(" | "));
});
console.log("O Windows de todos");
const ana = await person("ana");
const bia = await person("bia");
const caio = await person("caio", { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
caio.phone = true;
const everyone = [ana, bia, caio];
await check("quem abre o site cai direto na área de trabalho, junto com os outros", async () => {
  for (const p of everyone) await p.goto(SITE);
  for (const p of everyone) await ready(p);
  for (const p of everyone) await until(async () => (await p.locator(".net b").textContent()) === "3");
});
await check("a seta de uma aparece na tela da outra, no lugar certo", async () => {
  await ana.mouse.move(500, 300);
  await ana.mouse.move(700, 420, { steps: 10 });
  await until(async () => {
    const at = await bia.locator(".cursor.on span").boundingBox().catch(() => null);
    return at && Math.abs(at.x - 713) < 8 && Math.abs(at.y - 439) < 8;
  });
});
await check("janela aberta por uma aparece para todos, e a outra arrasta", async () => {
  await open(ana, "calc");
  await caio.waitForSelector("[data-program=calc]");
  await bia.waitForSelector("[data-program=calc]");
  const from = await boxOf(bia, "[data-program=calc] header");
  await bia.mouse.move(from.x + 60, from.y + 12);
  await bia.mouse.down();
  await bia.mouse.move(from.x + 260, from.y + 152, { steps: 12 });
  await bia.mouse.up();
  await until(async () => {
    const [a, b] = [await boxOf(ana, "[data-program=calc]"), await boxOf(bia, "[data-program=calc]")];
    return Math.abs(b.x - from.x - 200) < 12 && Math.abs(a.x - b.x) < 2 && Math.abs(a.y - b.y) < 2;
  });
});
await check("uma calculadora só: a conta começa com uma e termina com a outra", async () => {
  for (const k of ["7", "*"]) await key(ana, k);
  await until(async () => JSON.stringify(await admin("rooms/praca/app")).includes("7|*|1"));
  for (const k of ["6", "="]) await key(bia, k);
  await until(async () => (await ana.locator("[data-program=calc] output").textContent()) === "42,");
  // As duas apertando sem parar: nenhuma tecla se perde.
  await key(ana, "C");
  await Promise.all([ana, bia].map(async (p) => { for (let i = 0; i < 6; i++) await key(p, "1"); }));
  for (const p of [ana, bia]) await until(async () => (await p.locator("[data-program=calc] output").textContent()) === "111111111111,");
  await close(ana, "calc");
});
await check("três pessoas desenhando ao mesmo tempo no mesmo Paint", async () => {
  await open(ana, "paint");
  for (const p of everyone) await p.waitForSelector(".paint canvas");
  await ana.click(".paint [aria-label=Pincel]");
  await ana.click(".palette [data-color='16']");
  await bia.click(".palette [data-color='20']");
  await caio.tap(".palette [data-color='4']");
  for (let round = 0; round < 3; round++) {
    await Promise.all([draw(ana, circle(160 + round * 40, 160, 80)), draw(bia, circle(300 + round * 40, 200, 90)), draw(caio, circle(440, 180 + round * 30, 70))]);
  }
  await sameDrawing(...everyone);
  if ((await drawing(ana)).ink < 4000) throw new Error("quase nada foi desenhado");
});
await check("o traço aparece para os outros antes de terminar", async () => {
  const before = (await drawing(bia)).ink;
  const at = await boxOf(ana, ".paint canvas");
  await ana.mouse.move(at.x + 20, at.y + 380);
  await ana.mouse.down();
  await ana.mouse.move(at.x + 600, at.y + 380, { steps: 30 });
  await until(async () => (await drawing(bia)).ink > before + 200, 3000);
  await ana.mouse.up();
  await sameDrawing(...everyone);
});
await check("balde, desfazer e folha nova valem para todos", async () => {
  await bia.click(".paint [aria-label='Preencher com cor']");
  const at = await boxOf(bia, ".paint canvas");
  const before = await drawing(ana);
  await bia.mouse.click(at.x + 5, at.y + 5);
  await until(async () => (await drawing(caio)).ink > before.ink + 50000);
  await sameDrawing(...everyone);
  await bia.locator(".paint").press("Control+z");
  await until(async () => (await drawing(ana)).sum === before.sum);
  await shot(bia, "todos-paint-bia");
  await shot(caio, "todos-paint-celular");
  await caio.locator(".paint .menubar button", { hasText: "Arquivo" }).tap();
  await caio.locator(".menu button", { hasText: "Novo" }).tap();
  await until(async () => (await drawing(ana)).ink === 0);
  await close(ana, "paint");
});
await check("um Campo Minado só, todo mundo clicando", async () => {
  await open(bia, "mines");
  await ana.waitForSelector("[data-program=mines] .cells");
  await ana.locator("[data-program=mines] [data-i='40']").click();
  for (const p of everyone) await until(async () => (await p.locator("[data-program=mines] .c.open").count()) > 3);
  const shut = await bia.locator("[data-program=mines] .c.shut").first().getAttribute("data-i");
  await bia.locator(`[data-program=mines] [data-i='${shut}']`).click({ button: "right" });
  await until(async () => (await ana.locator(`[data-program=mines] [data-i='${shut}']`).getAttribute("data-look")) === "flag");
  // Cada um clica em tudo que vê, ao mesmo tempo, até alguém pisar na bomba.
  await Promise.all([ana, bia].map(async (p, n) => {
    for (let i = n; i < 81; i += 2) if (await p.locator(`[data-program=mines] [data-i='${i}'][data-look=shut]`).count()) await p.locator(`[data-program=mines] [data-i='${i}']`).click();
  }));
  const looks = (p) => p.locator("[data-program=mines] .c").evaluateAll((all) => all.map((c) => c.dataset.look).join());
  await until(async () => new Set(await Promise.all(everyone.map(looks))).size === 1);
  if (!(await looks(ana)).includes("boom")) throw new Error("ninguém pisou na bomba");
  await shot(ana, "todos-minas");
  await close(bia, "mines");
});
await check("no Bloco de notas de todos, ninguém escreve o que quer", async () => {
  await open(ana, "notepad");
  await bia.waitForSelector(".notepad textarea");
  await ana.locator(".notepad textarea").pressSequentially("segredo da ana", { delay: 15 });
  await until(async () => (await bia.locator(".notepad textarea").inputValue()).length === 14);
  await bia.locator(".notepad textarea").press("Backspace");
  await until(async () => (await ana.locator(".notepad textarea").inputValue()).length === 13);
  const room = JSON.stringify(await admin("rooms/praca"));
  if (/segredo/.test(room) || /segredo/.test(await bia.locator(".notepad textarea").inputValue())) throw new Error("o texto digitado saiu daqui");
  await close(ana, "notepad");
});
await check("Meu computador: uma navega, a outra vê", async () => {
  await open(ana, "computer");
  await bia.waitForSelector("[data-program=computer] [data-entry=disk]");
  await bia.locator("[data-program=computer] [data-entry=disk]").dblclick();
  await ana.waitForSelector("[data-program=computer] [data-entry=windows]");
  await ana.locator("[data-program=computer] .tb button", { hasText: "Voltar" }).click();
  await bia.waitForSelector("[data-program=computer] [data-entry=disk]");
  await close(bia, "computer");
});
await check("frase pronta e chamar a atenção", async () => {
  await open(ana, "messenger");
  await ana.locator("[data-program=messenger] .b-min").click();
  await ana.locator(".taskbar nav button").first().click();
  await ana.locator(".canned button").first().click();
  await bia.waitForSelector(".log:has-text('Oi!')");
  await ana.waitForTimeout(1100);
  await ana.locator(".msn .shake").click();
  await bia.waitForSelector(".balloon:has-text('chamou a sua atenção')");
  await ana.waitForTimeout(900); // a tela treme
  await close(ana, "messenger");
});
await check("ícone jogado na lixeira some para todos, e volta", async () => {
  const [icon, bin] = [await boxOf(ana, "[data-icon=paint]"), await boxOf(ana, "[data-icon=bin]")];
  await ana.mouse.move(icon.x + 38, icon.y + 20);
  await ana.mouse.down();
  await ana.mouse.move(bin.x + 38, bin.y + 20, { steps: 12 });
  await ana.mouse.up();
  for (const p of everyone) await until(async () => (await p.locator("[data-icon=paint]").count()) === 0);
  await open(bia, "bin", "computer");
  await bia.locator("[data-program=computer] [data-entry=paint]").dblclick();
  await until(async () => (await ana.locator("[data-icon=paint]").count()) === 1);
  await close(bia, "computer");
});
await check("papel de parede vale para todos", async () => {
  await ana.locator(".icons").click({ button: "right", position: { x: 1000, y: 600 } });
  await ana.locator(".context button", { hasText: "Propriedades" }).click();
  await ana.locator(".display li button", { hasText: "Azul" }).click();
  await ana.locator(".display .btn.main").click();
  await bia.waitForSelector(".wall[src*=azul]", { state: "attached" });
});
await check("caos: janelas sem parar até encher, e ninguém trava", async () => {
  const mess = async (p) => { for (let i = 0; i < 9; i++) { await p.locator(`[data-icon=${["calc", "mines", "notepad"][i % 3]}]`).dispatchEvent("dblclick"); await p.waitForTimeout(400); } };
  await Promise.all([mess(ana), mess(bia)]);
  await until(async () => (await ana.locator(".win").count()) === 16 && (await bia.locator(".win").count()) === 16, 20000);
  await until(async () => (await caio.locator(".win").count()) === 16);
  await ana.locator("[data-icon=calc]").dispatchEvent("dblclick");
  await ana.waitForSelector(".balloon:has-text('Memória virtual')");
  await ana.locator(".tray .net").click({ button: "right" });
  await ana.locator(".context button", { hasText: "cascata" }).click();
  await shot(bia, "todos-caos");
});
await check("conexão que cai: avisa, deixa mexer e sincroniza na volta", async () => {
  await admin("rooms/praca/win", "PUT", null);
  await admin("rooms/praca/app", "PUT", null);
  await until(async () => (await ana.locator(".win").count()) === 0);
  await open(ana, "calc");
  ana.cable.up = false;
  for (const ws of ana.cable.sockets) await ws.close();
  await ana.waitForSelector(".net.offline", { timeout: 40000 });
  await until(async () => (await bia.locator(".net b").textContent()) === "2", 90000);
  await key(ana, "9");
  ana.cable.up = true;
  await ana.waitForSelector(".net.online", { timeout: 90000 });
  await until(async () => (await bia.locator("[data-program=calc] output").textContent()) === "9,");
  await until(async () => (await bia.locator(".net b").textContent()) === "3");
});
await check("a hora chega: aviso, tela azul para todos e tudo limpo", async () => {
  await admin("rooms/praca/world/at", "PUT", Date.now() - 20 * 60_000 + 6000);
  for (const p of everyone) await p.waitForSelector(".countdown");
  await shot(ana, "todos-aviso");
  for (const p of everyone) await p.waitForSelector(".screen.blue", { timeout: 15000 });
  await shot(caio, "todos-tela-azul-celular");
  for (const p of everyone) await until(async () => (await p.locator(".screen").count()) === 0, 20000);
  for (const p of everyone) await until(async () => (await p.locator(".win").count()) === 0 && (await p.locator(".wall[src*=bliss]").count()) === 1);
});
await check("desligar pergunta, e recusa se acabou de reiniciar", async () => {
  const turnOff = async (what) => {
    await bia.click(".start-button");
    await bia.locator(".start footer button", { hasText: "Desligar" }).click();
    await bia.locator(".turnoff button", { hasText: what }).click();
    await bia.locator(".modal:has-text('Outras pessoas estão conectadas') button", { hasText: "Sim" }).click();
  };
  await turnOff("Reiniciar");
  await bia.waitForSelector(".balloon:has-text('recusou')");
  await admin("rooms/praca/world/at", "PUT", Date.now() - 6 * 60_000);
  await turnOff("Reiniciar");
  await ana.waitForSelector(".farewell:has-text('sendo desligado')");
  for (const p of everyone) await until(async () => (await p.locator(".screen").count()) === 0, 20000);
});
await check("dado estragado no banco não derruba a tela", async () => {
  await admin("rooms/praca/win/w9", "PUT", { p: "virus", x: "a" });
  await admin("rooms/praca/people/estranho", "PUT", { n: 5 });
  await admin("rooms/praca/chat/7", "PUT", "oi");
  await admin("rooms/praca/icons/paint", "PUT", "x");
  await admin("rooms/praca/app/w0/calc", "PUT", { a: 1 });
  await admin("rooms/praca/ink/estranho", "PUT", "x,y");
  await bia.waitForTimeout(500);
  if (!(await bia.locator(".taskbar").isVisible())) throw new Error("a área de trabalho sumiu");
  await admin("rooms/praca", "PUT", null);
});
await check("fechar a aba tira a pessoa do computador", async () => {
  await ana.close();
  await caio.close();
  await until(async () => (await bia.locator(".net b").textContent()) === "1");
});

console.log("Sala de amigos");
await bia.context().grantPermissions(["clipboard-read", "clipboard-write"]);
let link = "";
await check("Minha sala fica atrás do logoff, e o menu Iniciar copia o convite", async () => {
  await bia.click(".start-button");
  await bia.locator(".start footer button", { hasText: "logoff" }).click();
  await bia.locator(".turnoff button", { hasText: "Fazer logoff" }).click();
  await bia.click("[data-enter=mine]");
  await bia.fill(".user input", "Bia");
  await bia.keyboard.press("Enter");
  await ready(bia);
  await bia.click(".start-button");
  await bia.locator(".start .right button", { hasText: "Chamar amigos" }).click();
  // Sem https o navegador não deixa copiar, e o balão mostra o link.
  await bia.locator(".balloon").filter({ hasText: /Link copiado|O link deste/ }).waitFor();
  link = await bia.evaluate(() => navigator.clipboard?.readText() ?? document.querySelector(".balloon").textContent.match(/http\S+/)[0]);
  if (!/\?sala=[a-z0-9]{12}$/.test(link)) throw new Error(link);
});
const duda = await person("duda", { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
duda.phone = true;
await check("o convidado abre o link no celular e já está lá dentro", async () => {
  await duda.goto(link);
  await ready(duda);
  await until(async () => (await bia.locator(".net b").textContent()) === "2");
});
await check("escrever junto no Bloco de notas, os dois ao mesmo tempo", async () => {
  await open(bia, "notepad");
  await bia.locator(".notepad textarea").pressSequentially("Lista da festa: bolo", { delay: 25 });
  await duda.waitForSelector(".notepad textarea");
  const pc = bia.locator(".notepad textarea"), cel = duda.locator(".notepad textarea");
  await until(async () => (await cel.inputValue()) === "Lista da festa: bolo");
  await pc.evaluate((el) => { el.focus(); el.setSelectionRange(0, 0); });
  await cel.evaluate((el) => { el.focus(); el.setSelectionRange(el.value.length, el.value.length); });
  await Promise.all([pc.pressSequentially("ABCDEFGHIJ ", { delay: 60 }), cel.pressSequentially(" 1234567890", { delay: 70 })]);
  await until(async () => (await pc.inputValue()) === "ABCDEFGHIJ Lista da festa: bolo 1234567890" && (await cel.inputValue()) === (await pc.inputValue())).catch(async () => {
    throw new Error(`ficou "${await pc.inputValue()}" e "${await cel.inputValue()}"`);
  });
  await shot(duda, "amigos-celular");
});
await bia.close();
await check("convite de sala que não existe explica o que houve", async () => {
  await duda.goto(`${SITE}?sala=aaaaaaaaaaaa`);
  await duda.waitForSelector(".logon:has-text('não existe mais')");
});

console.log("Só eu");
const eva = await person("eva");
eva.cable.up = false;
await check("sem internet, entra sozinha e avisa", async () => {
  await eva.context().route(/:9099\//, (r) => r.abort());
  await eva.goto(SITE);
  await eva.waitForSelector(".taskbar", { timeout: 20000 });
  await eva.waitForSelector(".balloon:has-text('cabo de rede')");
});
await check("computador cheio: o login funciona, o banco não atende, e o aviso explica", async () => {
  const extra = await person("extra");
  extra.cable.up = false;
  await extra.context().route(/\/\.lp\?/, (r) => r.abort());
  await extra.goto(SITE);
  await extra.waitForSelector(".taskbar", { timeout: 25000 });
  await extra.waitForSelector(".balloon:has-text('pode estar cheio')");
  await shot(extra, "cheio");
  // Abriu uma vaga: o clique no ícone da rede leva para junto dos outros.
  await extra.context().unroute(/\/\.lp\?/);
  extra.cable.up = true;
  await extra.click(".net");
  await extra.waitForSelector(".net.online", { timeout: 40000 });
  await extra.close();
});
await check("todo programa abre", async () => {
  for (const [icon, id] of [["docs", "computer"], ["computer"], ["network", "computer"], ["bin", "computer"], ["messenger"], ["browser"], ["paint"], ["mines"], ["calc"], ["player"], ["notepad"]]) {
    await open(eva, icon, id);
    await close(eva, id ?? icon);
  }
  for (const name of ["desk.cpl", "taskmgr", "winver", "rstrui", "cmd", "control", "naoexiste"]) {
    await eva.click(".start-button");
    await eva.locator(".start .right button", { hasText: "Executar" }).click();
    await eva.fill(".run input", name);
    await eva.keyboard.press("Enter");
    await eva.waitForSelector(".win:not([data-program=run]) .body > :not(.loading)");
    while (await eva.locator(".win").count()) { await eva.locator(".win.active .b-close, .win .b-close").last().click(); await eva.waitForTimeout(60); }
  }
});
await check("Executar con/con dá a tela azul, e ela passa", async () => {
  await eva.click(".start-button");
  await eva.locator(".start .right button", { hasText: "Executar" }).click();
  await eva.fill(".run input", "con/con");
  await eva.keyboard.press("Enter");
  await eva.waitForSelector(".screen.blue");
  await eva.keyboard.press("a");
  await until(async () => (await eva.locator(".screen.blue").count()) === 0);
});
await check("desligar e ligar de novo", async () => {
  await eva.click(".start-button");
  await eva.locator(".start footer button", { hasText: "Desligar" }).click();
  await eva.locator(".turnoff button", { hasText: "Desativar" }).click();
  await eva.locator(".safe button").click({ timeout: 9000 });
  await eva.waitForSelector(".screen.boot");
  await eva.waitForSelector(".taskbar", { timeout: 25000 });
});

await browser.close();
server?.close();
console.log(`\n${passed.length} passaram, ${problems.length} problema(s)`);
for (const p of [...new Set(problems)]) console.log(`- ${p}`);
process.exit(problems.length ? 1 : 0);
