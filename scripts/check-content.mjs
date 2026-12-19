// Every object must have a picture and all its recordings in all three voices.
import fs from "node:fs";
import path from "node:path";
const root = path.resolve(import.meta.dirname, ".."), A = path.join(root, "public/assets");
const ix = JSON.parse(fs.readFileSync(`${A}/voice/index.json`)), bad = [];
const read = (c) => JSON.parse(fs.readFileSync(`${root}/content/${c}.json`));
const cats = ["colors", "fruits", "vegetables", "animals", "objects", "shapes", "numbers", "sounds", "logic"];
const lines = read("voice-lines"), count = {};
for (const c of cats) {
  const items = read(c);
  count[c] = items.length;
  if (items.length < 20) bad.push(`${c}: only ${items.length} objects`);
  for (const i of items) {
    if (!fs.existsSync(`${A}/img/${/^[ls]-/.test(i.id) ? i.id : `${c}-${i.id}`}.webp`)) bad.push(`no picture ${c}/${i.id}`);
    if (i.sound && !ix.sfx[i.sound]) bad.push(`no sound ${i.sound}`);
    if (i.lookalike && !fs.existsSync(`${A}/img/like-${i.id}.webp`)) bad.push(`no lookalike ${i.id}`);
    for (const v of ["saidosh", "lola", "robik"]) for (const p of i.voiceSound ? "nqds" : "nqd") if (!ix[`${v}/${c}`]?.[`${i.id}.${p}`]) bad.push(`no voice ${v}/${c}/${i.id}.${p}`);
  }
}
for (const v of ["saidosh", "lola", "robik"]) for (const k of [...Object.keys(lines.shared), "hello"]) if (!ix[`${v}/common`]?.[k]) bad.push(`no voice ${v}/${k}`);
console.log(count, "total", Object.values(count).reduce((a, b) => a + b), "| recordings", Object.values(ix).reduce((s, p) => s + Object.keys(p).length, 0));
if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
console.log("content is complete");
