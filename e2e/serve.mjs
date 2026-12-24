/**
 * Serve a pasta `out` com os mesmos cabeçalhos do Firebase Hosting, só com o emulador liberado.
 * `npm run testar` roda este arquivo direto e mostra o endereço para abrir em outro aparelho da rede.
 */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { networkInterfaces } from "node:os";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json", ".txt": "text/plain", ".xml": "application/xml",
  ".png": "image/png", ".webp": "image/webp", ".mp3": "audio/mpeg", ".woff2": "font/woff2",
};

export async function serve(port, host) {
  const { hosting } = JSON.parse(await readFile("firebase.json", "utf8"));
  const rules = hosting.headers.find((h) => h.source === "**").headers;
  const headersFor = (name) => {
    const local = `http://${name}:9000 http://${name}:9099 ws://${name}:9000`;
    return Object.fromEntries(rules.map((h) => [h.key, h.value.replace("connect-src", `connect-src ${local}`).replace("script-src", `script-src ${local}`).replace("frame-src", `frame-src ${local}`)]));
  };
  const server = createServer(async (req, res) => {
    const headers = headersFor((req.headers.host ?? "localhost").split(":")[0]);
    try {
      const path = normalize(decodeURIComponent(new URL(req.url, "http://localhost").pathname));
      const file = join("out", path.endsWith("/") ? `${path}index.html` : path);
      const body = await readFile(file);
      res.writeHead(200, { ...headers, "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(body);
    } catch {
      res.writeHead(404, { ...headers, "content-type": TYPES[".html"] }).end(await readFile("out/404.html"));
    }
  });
  await new Promise((ok, fail) => server.once("error", fail).listen(port, host, ok));
  return server;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT ?? 4630);
  await serve(port, "0.0.0.0");
  const lan = Object.values(networkInterfaces()).flat().find((n) => n?.family === "IPv4" && !n.internal)?.address ?? "localhost";
  console.log(`\n  Windows XP Online no ar, só nesta rede:\n\n    http://${lan}:${port}/\n\n  Abra em quantos aparelhos quiser. Ctrl+C desliga.\n`);
}
