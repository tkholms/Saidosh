// Lists every exported file with its hash and writes out/sw.js.
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { soundVersion } from "./sound-version.mjs";
const root = path.resolve(import.meta.dirname, ".."), out = path.join(root, "out");
const files = {};
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) walk(f);
    else {
      const p = path.relative(out, f).split(path.sep).join("/");
      if (p === "sw.js" || /\.(txt|map)$/.test(p) || /^(404|_not-found)/.test(p)) continue;
      files[p] = createHash("sha256").update(fs.readFileSync(f)).digest("hex").slice(0, 10);
    }
  }
})(out);
const core = Object.keys(files).filter((p) => p.startsWith("_next/") || /^(index|offline)\.html$|webmanifest$|voice\/index\.json$|bg\/menu|img\/(saidosh|lola|robik)/.test(p));
const sw = fs.readFileSync(path.join(root, "scripts/sw.template.js"), "utf8").replace("__SOUND__", JSON.stringify(soundVersion())).replace("__CORE__", JSON.stringify(core)).replace("__FILES__", JSON.stringify(files));
fs.writeFileSync(path.join(out, "sw.js"), sw);
const size = Object.keys(files).reduce((s, p) => s + fs.statSync(path.join(out, p)).size, 0);
console.log(`sw.js: ${Object.keys(files).length} files, ${core.length} core, ${(size / 1048576).toFixed(1)} MB offline`);
