/**
 * Teste no navegador, com gente de verdade na sala: duas pessoas no computador e uma no celular.
 * Roda dentro do emulador (`npm run test:e2e`) e nunca fala com o banco de verdade.
 */
import { createServer } from "node:http";
import { mkdir, readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { chromium } from "playwright";

const OUT = "test-results";
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json", ".txt": "text/plain" };
const DB = `http://${process.env.FIREBASE_DATABASE_EMULATOR_HOST ?? "127.0.0.1:9000"}`;
const NS = "demo-xp-default-rtdb";

// Os mesmos cabeçalhos que o Firebase Hosting manda, só com o emulador liberado.
const { hosting } = JSON.parse(await readFile("firebase.json", "utf8"));
const headers = Object.fromEntries(hosting.headers.find((h) => h.source === "**").headers.map((h) => [
  h.key, h.value.replace("connect-src", "connect-src http://localhost:* ws://localhost:*").replace("script-src", "script-src http://localhost:*").replace("frame-src", "frame-src http://localhost:*"),
]));

const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname));
  const file = join("out", path.endsWith("/") ? `${path}index.html` : path);
  try {
    const body = await readFile(file);
    res.writeHead(200, { ...headers, "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(body);
  } catch {
    res.writeHead(404, { ...headers, "content-type": TYPES[".html"] }).end(await readFile("out/404.html"));
  }
});
await new Promise((r) => server.listen(process.env.E2E_URL ? 0 : 4621, "127.0.0.1", r));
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
const open = async (page, id) => {
  const icon = page.locator(`[data-icon=${id}]`);
  await (page.phone ? icon.tap() : icon.dblclick());
  await page.waitForSelector(`[data-program=${id}] .body > :not(.loading)`);
};
/** Traz para a frente pela barra de tarefas, porque outra janela pode estar por cima. */
const front = async (page, id, name) => {
  if (await page.locator(`[data-program=${id}].active`).count()) return;
  await page.locator(".taskbar button", { hasText: name }).click();
  await page.waitForSelector(`[data-program=${id}].active`);
};

await mkdir(OUT, { recursive: true });
await admin("", "PUT", null);

console.log("Endereços");
await check("robots, mapa do site e página que não existe", async () => {
  if (process.env.E2E_URL) return;
  const seen = await Promise.all(["robots.txt", "sitemap.xml", "nao-existe"].map(async (p) => { const r = await fetch(SITE + p); return [r.status, (await r.text()).slice(0, 9)].join(" "); }));
  if (seen[0] !== "200 User-Agen" || !seen[1].startsWith("200 <?xml") || !seen[2].startsWith("404 <!DOCTYPE".slice(0, 12))) throw new Error(seen.join(" | "));
});
console.log("Praça pública");
const ana = await person("ana");
const bia = await person("bia");
for (const p of [ana, bia]) {
  await p.goto(SITE);
  await p.click("[data-enter=plaza]");
}
await check("as duas entram e se enxergam", async () => {
  for (const p of [ana, bia]) await until(async () => (await p.locator(".net b").textContent()) === "2");
});
await check("a seta de uma aparece na tela da outra, no lugar certo", async () => {
  await ana.mouse.move(500, 300);
  await ana.mouse.move(700, 420, { steps: 10 });
  await until(async () => {
    const at = await bia.locator(".cursor.on").boundingBox().catch(() => null);
    return at && Math.abs(at.x - 700) < 8 && Math.abs(at.y - 420) < 8;
  });
});
await check("janela aberta por uma aparece para a outra, e a outra arrasta", async () => {
  await open(ana, "calc");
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
await check("a conta feita por uma aparece na outra", async () => {
  for (const key of ["7", "×", "6", "="]) await ana.locator("[data-program=calc] .pad button", { hasText: new RegExp(`^${key}$`) }).click();
  await until(async () => (await bia.locator("[data-program=calc] output").textContent()) === "42");
});
await check("Campo Minado em dupla", async () => {
  await open(bia, "mines");
  await ana.waitForSelector("[data-program=mines] .cells");
  await ana.locator("[data-program=mines] [data-i='40']").click();
  await until(async () => (await bia.locator("[data-program=mines] .c.open").count()) > 3);
  const shut = await bia.locator("[data-program=mines] .c.shut").first().getAttribute("data-i");
  await bia.locator(`[data-program=mines] [data-i='${shut}']`).click({ button: "right" });
  await until(async () => (await ana.locator(`[data-program=mines] [data-i='${shut}']`).getAttribute("class")).includes("flag"));
});
await check("frase pronta e chamar a atenção", async () => {
  await open(ana, "messenger");
  await ana.locator(".canned button").first().click();
  await bia.waitForSelector(".balloon:has-text('Oi!')");
  await ana.waitForTimeout(1100);
  await ana.locator(".msn .shake").click();
  await bia.waitForSelector(".balloon:has-text('chamou a sua atenção')");
});
await check("arrastar ícone vale para todos", async () => {
  // "Chamar a atenção" treme a tela: espera parar antes de medir.
  let at = null;
  await until(async () => {
    const before = at?.x;
    await ana.waitForTimeout(150);
    at = await boxOf(ana, "[data-icon=bin]");
    return at.x === before;
  });
  await ana.locator("[data-program=messenger] .b-min").click();
  await ana.mouse.move(at.x + 40, at.y + 30);
  await ana.mouse.down();
  await ana.mouse.move(at.x + 40 + 86 * 3, at.y + 30, { steps: 8 });
  await ana.mouse.up();
  let now;
  await until(async () => Math.abs((now = await boxOf(bia, "[data-icon=bin]")).x - at.x - 86 * 3) < 3).catch(async (e) => {
    throw new Error(`de ${at.x} para ${now.x}, e na tela de quem arrastou ${(await boxOf(ana, "[data-icon=bin]")).x}: ${e.message}`);
  });
});
await check("papel de parede vale para todos", async () => {
  await ana.locator(".icons").click({ button: "right", position: { x: 1000, y: 600 } });
  await ana.locator(".context button", { hasText: "Propriedades" }).click();
  await ana.locator(".display li button", { hasText: "Fundo do mar" }).click();
  await ana.locator(".display .btn.main").click();
  await until(async () => (await admin("rooms/praca/desk/wall")) === "reef");
});
await shot(ana, "praca-ana");
await shot(bia, "praca-bia");
await check("na praça, Bloco de Notas é só de quem abriu", async () => {
  await open(ana, "notepad");
  await ana.fill(".notepad textarea", "segredo");
  await ana.waitForTimeout(900);
  if (await bia.locator("[data-program=notepad]").count()) throw new Error("apareceu para a outra");
  if (JSON.stringify(await admin("rooms/praca")).includes("segredo")) throw new Error("foi para o banco");
});
await check("conexão que cai: avisa, deixa mexer e sincroniza na volta", async () => {
  ana.cable.up = false;
  for (const ws of ana.cable.sockets) await ws.close();
  await ana.waitForSelector(".net.offline", { timeout: 40000 });
  await until(async () => (await bia.locator(".net b").textContent()) === "1", 90000);
  await front(ana, "calc", "Calculadora");
  await ana.locator("[data-program=calc] .pad button", { hasText: /^C$/ }).click();
  await ana.locator("[data-program=calc] .pad button", { hasText: /^9$/ }).click();
  ana.cable.up = true;
  await ana.waitForSelector(".net.online", { timeout: 90000 });
  await until(async () => (await bia.locator("[data-program=calc] output").textContent()) === "9");
  await until(async () => (await bia.locator(".net b").textContent()) === "2");
});
await check("dado estragado no banco não derruba a tela", async () => {
  await admin("rooms/praca/win/w9", "PUT", { p: "virus", x: "a" });
  await admin("rooms/praca/people/estranho", "PUT", { n: 5 });
  await admin("rooms/praca/chat/7", "PUT", "oi");
  await admin("rooms/praca/icons/paint", "PUT", "x");
  await admin("rooms/praca/app/w0/calc", "PUT", { a: 1 });
  await bia.waitForTimeout(500);
  if (!(await bia.locator(".taskbar").isVisible())) throw new Error("a área de trabalho sumiu");
  await admin("rooms/praca", "PUT", null);
});
await check("fechar a aba tira a pessoa da sala", async () => {
  await ana.close();
  await until(async () => (await bia.locator(".net b").textContent()) === "1");
});
await bia.close();

console.log("Sala de amigos");
const caio = await person("caio");
await caio.context().grantPermissions(["clipboard-read", "clipboard-write"]);
await caio.goto(SITE);
await caio.click("[data-enter=mine]");
await caio.fill(".place input", "Caio");
await caio.click(".place form button");
let link = "";
await check("criar a sala copia o convite", async () => {
  await caio.waitForSelector(".balloon:has-text('Link copiado')");
  link = await caio.evaluate(() => navigator.clipboard.readText());
  if (!/\?sala=[a-z0-9]{12}$/.test(link)) throw new Error(link);
});
const duda = await person("duda", { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
duda.phone = true;
await check("o convidado entra pelo celular", async () => {
  await duda.goto(link);
  await duda.fill(".place input", "Duda");
  await shot(duda, "celular-convite");
  await duda.tap(".place form button");
  await until(async () => (await caio.locator(".net b").textContent()) === "2");
});
await check("escrever junto no Bloco de Notas", async () => {
  await open(caio, "notepad");
  await caio.locator(".notepad textarea").pressSequentially("Lista da festa: ", { delay: 25 });
  await duda.waitForSelector(".notepad textarea");
  await until(async () => (await duda.locator(".notepad textarea").inputValue()) === "Lista da festa: ");
  await duda.locator(".notepad textarea").pressSequentially("bolo", { delay: 25 });
  await until(async () => (await caio.locator(".notepad textarea").inputValue()) === "Lista da festa: bolo");
  await shot(duda, "celular-notas");
});
await check("os dois digitando ao mesmo tempo, ninguém perde nada", async () => {
  const pc = caio.locator(".notepad textarea"), cel = duda.locator(".notepad textarea");
  await pc.evaluate((el) => { el.focus(); el.setSelectionRange(0, 0); });
  await cel.evaluate((el) => { el.focus(); el.setSelectionRange(el.value.length, el.value.length); });
  await Promise.all([pc.pressSequentially("ABCDEFGHIJ ", { delay: 60 }), cel.pressSequentially(" 1234567890", { delay: 70 })]);
  await until(async () => (await pc.inputValue()) === "ABCDEFGHIJ Lista da festa: bolo 1234567890" && (await cel.inputValue()) === (await pc.inputValue())).catch(async () => {
    throw new Error(`ficou "${await pc.inputValue()}" e "${await cel.inputValue()}"`);
  });
});
const ink = (page) => page.evaluate(() => {
  const c = document.querySelector(".paint canvas");
  const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
  let n = 0;
  for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] < 700) n++;
  return n;
});
await check("desenhar junto no Paint, e desfazer", async () => {
  await open(caio, "paint");
  await duda.waitForSelector(".paint canvas");
  await caio.locator(".palette [aria-label='Cor #ed1c24']").click();
  await caio.locator("[aria-label=Pincel]").click();
  const at = await boxOf(caio, ".paint canvas");
  await caio.mouse.move(at.x + 60, at.y + 60);
  await caio.mouse.down();
  for (let i = 0; i <= 60; i++) await caio.mouse.move(at.x + 60 + i * 6, at.y + 120 + Math.sin(i / 5) * 60);
  await caio.mouse.up();
  await until(async () => (await ink(duda)) > 3000);
  const before = await ink(caio);
  if (Math.abs(before - (await ink(duda))) > before * 0.02) throw new Error("os desenhos ficaram diferentes");
  await shot(caio, "amigos-caio");
  await shot(duda, "celular-paint");
  await caio.locator(".paint").press("Control+z");
  await until(async () => (await ink(duda)) < before);
});
await check("lixeira devolve a janela com o que tinha dentro", async () => {
  await front(caio, "notepad", "Bloco de Notas");
  await caio.locator("[data-program=notepad] .b-close").click();
  await until(async () => (await caio.locator("[data-program=notepad]").count()) === 0);
  await caio.locator("[data-program=paint] .b-min").click();
  await open(caio, "bin");
  await caio.locator(".bin .rows button").first().dblclick();
  await until(async () => (await caio.locator(".notepad textarea").inputValue().catch(() => "")) === "ABCDEFGHIJ Lista da festa: bolo 1234567890");
});
await caio.close();
await check("convite de sala que não existe explica o que houve", async () => {
  await duda.goto(`${SITE}?sala=aaaaaaaaaaaa`);
  await duda.tap(".place form button");
  await duda.waitForSelector(".oops:has-text('não existe mais')");
});
await duda.close();

console.log("Só eu");
const eva = await person("eva");
await eva.goto(SITE);
await eva.click("[data-enter=solo]");
await check("recarregar a página mantém janelas e texto", async () => {
  await open(eva, "notepad");
  await eva.fill(".notepad textarea", "guardado aqui");
  await eva.waitForTimeout(800);
  await eva.reload();
  await eva.click("[data-enter=solo]");
  await until(async () => (await eva.locator(".notepad textarea").inputValue().catch(() => "")) === "guardado aqui");
});
await check("todo programa abre", async () => {
  await eva.locator("[data-program=notepad] .b-close").click();
  for (const id of ["computer", "messenger", "browser", "paint", "mines", "calc", "player", "bin"]) {
    await open(eva, id);
    await eva.locator(`[data-program=${id}] .b-close`).click();
  }
  for (const name of ["Propriedades de Vídeo", "Gerenciador de Tarefas", "Restaurar o Sistema", "Sobre o XP Online", "Prompt de Comando", "Executar"]) {
    await eva.click(".start-button");
    await eva.locator(".start .right button", { hasText: name }).click();
    await eva.waitForSelector(".win.active .body > :not(.loading)");
    await eva.locator(".win.active .b-close").click();
    await until(async () => (await eva.locator(".win").count()) === 0);
  }
});
await check("Executar abre programa e a tela azul volta", async () => {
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
  await eva.locator(".turnoff button", { hasText: "Desligar" }).click();
  await eva.locator(".safe button").click({ timeout: 9000 });
  await eva.waitForSelector("[data-enter=solo]", { timeout: 9000 });
});

await browser.close();
server.close();
console.log(`\n${passed.length} passaram, ${problems.length} problema(s)`);
for (const p of [...new Set(problems)]) console.log(`- ${p}`);
process.exit(problems.length ? 1 : 0);
