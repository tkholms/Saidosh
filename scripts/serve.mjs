// Tiny static server for out/: node scripts/serve.mjs [port]
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
const out = path.resolve(import.meta.dirname, "../out"), port = Number(process.argv[2] ?? 3000);
const T = { html: "text/html; charset=utf-8", js: "text/javascript", css: "text/css", json: "application/json", webp: "image/webp", png: "image/png", mp3: "audio/mpeg", woff2: "font/woff2", webmanifest: "application/manifest+json", txt: "text/plain" };
http.createServer((q, s) => {
  let f = path.join(out, path.normalize(decodeURIComponent(new URL(q.url, "http://x").pathname)));
  if (!f.startsWith(out)) return s.writeHead(403).end();
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
  if (!fs.existsSync(f)) return s.writeHead(404).end("not found");
  s.writeHead(200, { "content-type": T[path.extname(f).slice(1)] ?? "application/octet-stream" });
  fs.createReadStream(f).pipe(s);
}).listen(port, () => console.log(`http://localhost:${port}`));
