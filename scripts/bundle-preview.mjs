// Copies out/ to <dir> for hosts with a small file limit: pictures go into a few JSON bundles.
// SAIDOSH_RELATIVE=1 NEXT_PUBLIC_IMAGE_PACKS=8 npm run build && node scripts/bundle-preview.mjs <dir> 8
import fs from "node:fs";
import path from "node:path";
const [dir, n = "8"] = process.argv.slice(2), out = path.resolve(import.meta.dirname, "../out");
fs.rmSync(dir, { recursive: true, force: true });
fs.cpSync(out, dir, { recursive: true, filter: (f) => !/(\.txt|\.map|404.*|_not-found.*|sw\.js|offline\.html|icon-(512|maskable)\.png)$/.test(f) });
const pics = fs.readdirSync(`${dir}/assets/img`), packs = Array.from({ length: +n }, () => []);
pics.forEach((f, i) => packs[i % n].push(JSON.stringify({ name: f.slice(0, -5), webp: fs.readFileSync(`${dir}/assets/img/${f}`, "base64") })));
packs.forEach((p, i) => fs.writeFileSync(`${dir}/assets/pictures-${i}.json`, `[\n${p.join(",\n")}\n]`));
for (const f of pics) if (!/^(lola-greet|robik-greet|saidosh-happy)\.webp$/.test(f)) fs.rmSync(`${dir}/assets/img/${f}`);
// names that start with "_" are often reserved
fs.renameSync(`${dir}/_next`, `${dir}/next`);
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else if (/\.(html|js|css)$/.test(f)) fs.writeFileSync(f, fs.readFileSync(f, "utf8").replaceAll("_next/", "next/")); } })(dir);
