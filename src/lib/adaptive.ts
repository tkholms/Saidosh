import type { CategoryId, Item } from "./content";
import { alike, ITEMS } from "./content";
import { shuffle, weighted } from "./random";
import { progress, update } from "./store";

export const MAX_LEVEL = 5;
export const levelOf = (c: CategoryId) => progress().levels[c]?.level ?? 1;

/** Number of answers to choose from. Everyone starts with two. */
export const choices = (level: number) => [2, 3, 4, 4, 6][level - 1];
/** Vocabulary grows with the level: familiar things come first. */
const vocabulary = (level: number, all: number) => Math.min(all, [8, 12, 16, 20, 99][level - 1]);

/**
 * Four rounds in a row solved at the first try: one step up.
 * Two difficult rounds in a row: one step down. The child is never told.
 */
export function report(c: CategoryId, mistakes: number, item?: Item) {
  update((s) => {
    const cur = s.levels[c] ?? { level: 1, run: 0 };
    let { level, run } = cur;
    if (mistakes === 0) run = Math.max(0, run) + 1;
    else if (mistakes >= 2) run = Math.min(0, run) - 1;
    else run = 0;
    if (run >= 4 && level < MAX_LEVEL) { level++; run = 0; }
    if (run <= -2) { level = Math.max(1, level - 1); run = 0; }
    const key = item && `${item.category}.${item.id}`;
    const [seen, known] = (key && s.items[key]) || [0, 0];
    return { levels: { ...s.levels, [c]: { level, run } }, ...(key ? { items: { ...s.items, [key]: [seen + 1, known + (mistakes ? 0 : 1)] } } : {}) };
  });
}

export const pool = (c: CategoryId, level: number) => ITEMS[c].slice(0, vocabulary(level, ITEMS[c].length));

/** Prefers objects the child has met less often or still mixes up. */
export function nextTarget(from: Item[], recent: string[]): Item {
  const fresh = from.filter((i) => !recent.includes(i.id));
  return weighted(fresh.length ? fresh : from, (i) => {
    const [seen, known] = progress().items[`${i.category}.${i.id}`] ?? [0, 0];
    return 1 / (1 + known * 0.6) + (seen > known ? 0.5 : 0);
  });
}

/** Wrong answers: clearly different at first, from the same family later. */
export function distractors(target: Item, from: Item[], n: number, level: number): Item[] {
  const out: Item[] = [];
  const opposite = target.opposite && from.find((i) => i.id === target.opposite);
  if (opposite) out.push(opposite);
  const rest = shuffle(from.filter((i) => i.id !== target.id && !out.includes(i)));
  if (level >= 4) rest.sort((a, b) => Number(b.group === target.group) - Number(a.group === target.group));
  for (const i of rest) {
    if (out.length >= n) break;
    if (level < 4 && (alike(i, target) || out.some((o) => alike(o, i)))) continue;
    if (target.category === "logic" && i.group !== target.group && out.some((o) => o.group === i.group)) continue;
    out.push(i);
  }
  return out.slice(0, n);
}
