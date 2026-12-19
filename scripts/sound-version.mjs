// One short hash for all recordings.
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
const dir = path.resolve(import.meta.dirname, "../public/assets/voice");
export function soundVersion() {
  const h = createHash("sha256");
  for (const f of fs.readdirSync(dir, { recursive: true }).map(String).sort()) if (/\.(mp3|json)$/.test(f)) h.update(f).update(fs.readFileSync(path.join(dir, f)));
  return h.digest("hex").slice(0, 8);
}
