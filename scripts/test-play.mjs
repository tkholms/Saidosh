// Plays the app like a child would. node scripts/test-play.mjs [shots|play|offline|all] ; needs `npm run build` first.
import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
import fs from "node:fs";
const mode = process.argv[2] ?? "all", only = process.argv[3], PORT = 4173, URL0 = `http://localhost:${PORT}/`, SHOTS = process.env.SHOTS ?? "/tmp/shots";
fs.mkdirSync(SHOTS, { recursive: true });
const srv = spawn("node", ["scripts/serve.mjs", PORT], { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 700));
const browser = await chromium.launch({ executablePath: process.env.CHROME, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--autoplay-policy=user-gesture-required"] });
const problems = [];
const watch = (page, tag) => {
  page.on("pageerror", (e) => problems.push(`${tag}: ${e.message}`));
  page.on("console", (m) => /error|warning/.test(m.type()) && !/GPU|WebGL|GL Driver|ReadPixels|favicon/.test(m.text()) && problems.push(`${tag}: ${m.text()}`));
  page.on("response", (r) => r.status() >= 400 && problems.push(`${tag}: ${r.status()} ${r.url()}`));
};
const DEVICES = { iphone: [390, 844, 3], iphoneSE: [375, 667, 2], iphoneLand: [844, 390, 3], ipad: [820, 1180, 2], ipadLand: [1180, 820, 2], android: [360, 740, 3], androidTab: [1280, 800, 1.5], desktop: [1440, 900, 1] };
const CATS = ["colors", "fruits", "vegetables", "animals", "objects", "shapes", "numbers", "sounds", "logic"];
/** Buttons breathe and float, so skip the "is it still?" check. */
const tap = async (page, sel) => { await page.locator(sel).first().waitFor({ timeout: 15000 }); await page.locator(sel).first().click({ force: true }); };
async function enter(page) {
  await page.goto(URL0);
  await tap(page, ".play");
  if (await page.locator(".friend-card").count()) { await tap(page, ".friend-card.saidosh"); await tap(page, ".play.small"); }
  await page.waitForSelector(".tile");
}
const hash = (page, h) => page.evaluate((x) => { location.hash = x; }, h);

if (mode === "shots" || mode === "all") {
  for (const [name, [width, height, deviceScaleFactor]] of Object.entries(DEVICES)) {
    if (only && !only.split(",").includes(name)) continue;
    const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: Math.min(deviceScaleFactor, 1.5), hasTouch: true });
    const page = await ctx.newPage(); watch(page, name);
    const shot = async (n, wait = 1500) => { await page.waitForTimeout(wait); await page.screenshot({ path: `${SHOTS}/${name}-${n}.jpg`, type: "jpeg", quality: 80 }); };
    await page.goto(URL0); await page.waitForSelector(".play"); await shot("0splash", 700);
    await tap(page, ".play"); await page.waitForTimeout(1800); await tap(page, ".friend-card.lola"); await shot("1friends");
    await tap(page, ".play.small"); await page.waitForSelector(".tile"); await shot("2menu", 2000);
    await hash(page, "animals"); await shot("3category");
    for (const [h, w] of [["fruits-find", 1500], ["animals-sound", 1500], ["vegetables-shadow", 1500], ["numbers-count", 1500], ["shapes-puzzle", 1500], ["objects-memory", 1500], ["colors-pop", 1500], ["fruits-explore", 1500], ["logic-size", 1500]]) { await hash(page, h); await shot("4" + h, w); }
    await hash(page, "animals-explore"); await page.waitForTimeout(800); await tap(page, ".card"); await shot("5big");
    // nothing may stick out of the screen or be too small for a toddler's finger
    for (const c of CATS) { await hash(page, c); await page.waitForTimeout(250);
      const bad = await page.evaluate(() => [...document.querySelectorAll("button")].map((b) => { const r = b.getBoundingClientRect(); return [b.className, Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom), Math.min(r.width, r.height)]; }).filter(([c, l, t, r, b, s]) => l < -1 || t < -1 || r > innerWidth + 1 || b > innerHeight + 1 || s < 48));
      if (bad.length) problems.push(`${name} ${c} layout: ${JSON.stringify(bad.slice(0, 3))}`); }
    await ctx.close(); console.log("shots", name);
  }
}

if (mode === "play" || mode === "all") {
  const ctx = await browser.newContext({ viewport: { width: 820, height: 900 }, hasTouch: true });
  await ctx.addInitScript(() => { // speed audio up so a full play-through takes minutes, count what is played
    window.__played = []; window.__max = 0; let on = 0;
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...a) { if (!this.loop) { this.playbackRate.value = 16; window.__played.push(this.buffer?.duration ?? 0); } return start.apply(this, a); };
  });
  const page = await ctx.newPage(); watch(page, "play");
  await enter(page);
  const games = {};
  for (const c of CATS) { await hash(page, c); await page.waitForSelector(".tile.game"); await page.waitForTimeout(150); games[c] = await page.$$eval(".tile.game", (t) => t.map((x) => x.dataset.game)); }
  let count = 0;
  for (const c of CATS) for (const g of games[c]) {
    if (only && !`${c}-${g}`.match(only)) continue;
    const tag = `${c}-${g}`; await hash(page, c); await tap(page, `.tile.game[data-game=${g}]`); count++;
    if (g === "explore") {
      await page.locator(".card").first().waitFor(); const n = await page.locator(".card").count(); if (n < 4) problems.push(tag + ": few cards");
      await tap(page, ".card"); await tap(page, '[aria-label="Следующая картинка"]'); await page.waitForTimeout(200); await page.mouse.click(5, 5); await tap(page, '[aria-label="Вперёд"]'); continue;
    }
    const t0 = Date.now(); let wrongDone = false;
    while (!(await page.locator(".party-buttons").count())) {
      if (Date.now() - t0 > 60000) { problems.push(tag + ": did not finish"); await page.screenshot({ path: `${SHOTS}/stuck-${tag}.jpg` }); break; }
      if (g === "memory") { await page.evaluate(() => { const f = [...document.querySelectorAll(".flip:not(.got)")]; const held = document.querySelector(".flip.held:not(.got)"); const a = held ?? f[0]; if (!a) return; const b = f.find((x) => x !== a && x.dataset.pair === a.dataset.pair); (held ? b : a)?.click(); }); }
      else if (!wrongDone && g !== "pop") { const w = page.locator('[data-ok="false"]'); if (await w.count()) { await w.first().click({ force: true, timeout: 1000 }).catch(() => {}); await w.first().click({ force: true, timeout: 1000 }).catch(() => {}); wrongDone = true; await page.waitForTimeout(150); if (!(await page.locator(".hinted").count()) && g !== "puzzle") problems.push(tag + ": no hint after two misses"); } }
      else if (g === "pop") await page.evaluate(() => document.querySelector(".bubble:not(.popped)")?.click());
      else await page.evaluate(() => document.querySelector('.options [data-ok="true"]:not(.chosen):not(.counted)')?.click());
      await page.waitForTimeout(110);
    }
    process.stdout.write(tag + " ");
    if (g === "find") { await tap(page, '[aria-label="Играть ещё раз"]'); await page.waitForSelector(".options .card"); }
  }
  console.log(`\nplayed ${count} games, clips started: ${await page.evaluate(() => window.__played.length)}`);
  await page.waitForTimeout(400);
  const saved = () => page.evaluate(() => new Promise((ok) => { const r = indexedDB.open("saidosh", 1); r.onsuccess = () => { const q = r.result.transaction("progress").objectStore("progress").get("v1"); q.onsuccess = () => ok(q.result); }; }));
  const before = await saved();
  await page.reload(); await tap(page, ".play"); await page.waitForTimeout(500);
  const after = await saved();
  if (JSON.stringify(before.games) !== JSON.stringify(after.games) || after.character !== "saidosh") problems.push("progress was lost after reload");
  console.log("levels", JSON.stringify(after.levels), "games", Object.keys(after.games).length, "items", Object.keys(after.items).length);
  await ctx.close();
}

if (mode === "offline" || mode === "all") {
  const ctx = await browser.newContext({ viewport: { width: 820, height: 1180 }, hasTouch: true });
  const page = await ctx.newPage(); watch(page, "offline");
  await enter(page);
  await page.waitForSelector('.offline[data-ready="true"]', { timeout: 60000 });
  const n = await page.evaluate(async () => (await (await caches.open("saidosh-files")).keys()).length);
  srv.kill(); await ctx.setOffline(true); await new Promise((r) => setTimeout(r, 300));
  await page.reload(); await tap(page, ".play"); await page.waitForTimeout(800);
  const live = await page.waitForSelector('.mascot[data-live="true"]', { timeout: 15000 }).then(() => true, () => false);
  let bad = 0;
  for (const c of CATS) { await hash(page, c + "-explore"); await page.waitForTimeout(500); await tap(page, ".card"); await page.waitForTimeout(350);
    bad += await page.evaluate(() => [...document.images].filter((i) => i.complete && !i.naturalWidth).length); }
  await page.screenshot({ path: `${SHOTS}/offline.jpg` });
  // every voice pack must come from storage too
  const audio = await page.evaluate(async () => { const ix = await (await fetch("assets/voice/index.json")).json(); let ok = 0, clips = 0, broken = []; const ac = new OfflineAudioContext(1, 32000, 32000);
    for (const [k, v] of Object.entries(ix)) { const b = await (await fetch(`assets/voice/${k}.mp3`)).arrayBuffer(); ok++; for (const [name, [s, e]] of Object.entries(v)) { try { const d = await ac.decodeAudioData(b.slice(s, e)); if (d.duration < 0.12) broken.push(`${k}:${name}`); clips++; } catch { broken.push(`${k}:${name}`); } } } return { packs: ok, clips, broken }; });
  console.log("offline: server stopped, cached files", n, "| live 3D mascot", !!live, "| broken images", bad, "| audio", JSON.stringify(audio));
  if (bad || audio.broken.length || !live) problems.push("offline check failed");
  await ctx.close();
}
console.log(problems.length ? `PROBLEMS (${problems.length})\n` + [...new Set(problems)].slice(0, 40).join("\n") : "no problems");
srv.kill(); await browser.close(); process.exit(problems.length ? 1 : 0);
