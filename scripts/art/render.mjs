// Renders 3D illustrations in headless Chrome: node scripts/art/render.mjs <outDir> [group ...]
import { build } from "esbuild";
import { chromium } from "playwright-core";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";

const [out, ...only] = process.argv.slice(2);
const root = path.resolve(import.meta.dirname, "../..");
const js = await build({ entryPoints: [path.join(root, "scripts/art/page.ts")], bundle: true, write: false, format: "iife" });
const font = fs.readFileSync(path.join(root, "node_modules/@fontsource/fredoka/files/fredoka-latin-700-normal.woff"));
const server = http.createServer((q, s) => {
  if (q.url === "/p.js") s.setHeader("content-type", "text/javascript").end(js.outputFiles[0].contents);
  else if (q.url === "/font.woff") s.end(font);
  else s.setHeader("content-type", "text/html").end("<!doctype html><script src=/p.js></script>");
}).listen(0);
const browser = await chromium.launch({ executablePath: process.env.CHROME, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const page = await browser.newPage();
page.on("pageerror", (e) => console.error(e));
page.on("console", (m) => m.type() === "error" && console.error(m.text()));
await page.goto(`http://localhost:${server.address().port}/`);
await page.evaluate(() => window.art.ready());
fs.mkdirSync(out, { recursive: true });
const shot = async (name, fn, ...args) => {
  const url = await page.evaluate(([f, a]) => window.art[f](...a), [fn, args]);
  fs.writeFileSync(path.join(out, name + ".png"), Buffer.from(url.split(",")[1], "base64"));
};
const load = (c) => JSON.parse(fs.readFileSync(path.join(root, `content/${c}.json`)));
const want = (g) => !only.length || only.includes(g);
if (want("mascots")) for (const id of ["saidosh", "lola", "robik"]) for (const [m, t] of [["idle", 1], ["greet", 0.9], ["happy", 0.9], ["think", 1], ["encourage", 1]]) await shot(`${id}-${m}`, "mascot", id, m, t, 640, m === "encourage" ? 0.7 : 0);
if (want("mascots")) await shot("icon-saidosh", "icon", "saidosh");
if (want("items")) for (const c of ["fruits", "vegetables", "logic"]) for (const i of load(c)) if (i.image === "r") await shot(i.id, "item", i.id);
if (want("colors")) for (const i of load("colors")) await shot(i.id === "orange" ? "c-orange" : i.id === "raspberry" ? "c-raspberry" : i.id, "color", i.hex);
if (want("shapes")) for (const i of load("shapes")) await shot(i.id, "shape", i.id);
if (want("numbers")) for (const i of load("numbers")) await shot(i.id, "digit", i.value);
if (want("scenes")) for (const s of ["menu", "colors", "fruits", "vegetables", "animals", "objects", "shapes", "numbers", "sounds", "logic"]) await shot("bg-" + s, "scene", s);
await browser.close();
server.close();
