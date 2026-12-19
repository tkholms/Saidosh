import { alike, byRef, type CategoryId, COLOURED, img, type Item, ITEMS } from "@/lib/content";
import { choices, distractors, levelOf, nextTarget, pool } from "@/lib/adaptive";
import { hasSound, say } from "@/lib/lines";
import { pick, shuffle } from "@/lib/random";
import type { GameId } from "./catalog";

export interface Option { key: string; img: string; ok: boolean; label: string; /** Says what was tapped. */ voice: string[]; tint?: string }
export type Stimulus =
  | { kind: "picture" | "shadow"; img: string; label: string }
  | { kind: "sound"; clip: string }
  | { kind: "crowd"; img: string; n: number; label: string }
  | { kind: "row"; imgs: string[] };
export interface Round { item?: Item; prompt: string[]; stimulus?: Stimulus; options: Option[]; /** Said after the right answer. */ reveal: string[] }

const option = (i: Item, ok: boolean): Option => ({ key: i.id, img: i.img, ok, label: i.name, voice: [say.name(i)] });
const many = (t: Item, from: Item[], level: number, n = choices(level)) =>
  shuffle([option(t, true), ...distractors(t, from, n - 1, level).map((i) => option(i, false))]);

const FOREST = ["bear", "wolf", "fox", "hedgehog", "squirrel", "owl"];
const EASY_WORLD: CategoryId[] = ["fruits", "animals", "objects", "vegetables"];

/** Builds one question. `recent` keeps the same object from coming up twice in a row. */
export function makeRound(game: GameId, c: CategoryId, recent: string[]): Round {
  const level = levelOf(c);
  const all = pool(c, level);
  switch (game) {
    case "same": {
      const t = nextTarget(all, recent);
      return { item: t, prompt: ["game.same"], stimulus: { kind: "picture", img: t.img, label: t.name }, options: many(t, all, level), reveal: [say.name(t)] };
    }
    case "shadow": {
      const t = nextTarget(all, recent);
      return { item: t, prompt: ["game.shadow"], stimulus: { kind: "shadow", img: t.img, label: "Тень" }, options: many(t, all, level), reveal: [say.name(t)] };
    }
    case "sound": {
      const s = ITEMS[c].filter(hasSound), from = s.slice(0, level < 3 ? 12 : 99), t = nextTarget(from, recent), clip = say.sound(t)!;
      return { item: t, prompt: [c === "animals" ? "game.sound.animals" : "game.sound", clip], stimulus: { kind: "sound", clip }, options: many(t, from, level), reveal: [say.about(t)] };
    }
    case "odd": {
      const n = Math.max(3, Math.min(5, choices(level) + 1));
      if (c === "colors" || c === "numbers" || c === "shapes") {
        const t = nextTarget(all, recent), base = pick(all.filter((i) => i.id !== t.id && !alike(i, t)));
        const same = Array.from({ length: n - 1 }, (_, k) => ({ ...option(base, false), key: `${base.id}${k}` }));
        return { item: t, prompt: ["game.odd"], options: shuffle([option(t, true), ...same]), reveal: [say.name(t)] };
      }
      const base = c === "logic" ? pick(EASY_WORLD) : c;
      const others = (base === "sounds" ? ["fruits", "vegetables"] : EASY_WORLD.filter((x) => x !== base && !(base === "fruits" && x === "vegetables") && !(base === "vegetables" && x === "fruits"))) as CategoryId[];
      const t = nextTarget(pool(pick(others), Math.max(1, level - 1)), recent);
      return { item: t, prompt: ["game.odd"], options: shuffle([option(t, true), ...shuffle(pool(base, level)).slice(0, n - 1).map((i) => option(i, false))]), reveal: [say.name(t)] };
    }
    case "sort": {
      const basket = (key: string, image: string, label: string, ok: boolean, voice: string[]): Option => ({ key, img: img(image), label, ok, voice });
      if (c === "animals") {
        const forest = Math.random() < 0.5;
        const t = nextTarget(ITEMS.animals.filter((i) => (forest ? FOREST.includes(i.id) : i.group === "home")), recent);
        return { item: t, prompt: [say.name(t), "game.sort.animals"], stimulus: { kind: "picture", img: t.img, label: t.name }, options: [basket("home", "ui-house", "Дом", !forest, []), basket("forest", "ui-forest", "Лес", forest, [])], reveal: [say.about(t)] };
      }
      if (c === "objects") {
        const toy = Math.random() < 0.5, t = nextTarget(ITEMS.objects.filter((i) => i.group === (toy ? "toys" : "clothes") && i.id !== "teddy" && i.id !== "tshirt"), recent);
        return { item: t, prompt: [say.name(t), "game.sort.objects"], stimulus: { kind: "picture", img: t.img, label: t.name }, options: [basket("toys", "ui-toybox", "Игрушки", toy, []), basket("clothes", "ui-wardrobe", "Одежда", !toy, [])], reveal: [say.about(t)] };
      }
      if (c === "logic") {
        const beast = Math.random() < 0.5, t = nextTarget(pool(beast ? "animals" : "objects", 3).filter((i) => i.id !== "car" && i.id !== "cat"), recent);
        return { item: t, prompt: [say.name(t), "game.sort.objects"], stimulus: { kind: "picture", img: t.img, label: t.name }, options: [basket("animals", "menu-animals", "Животные", beast, ["cat.animals"]), basket("objects", "menu-objects", "Предметы", !beast, ["cat.objects"])], reveal: [say.name(t)] };
      }
      const fruit = Math.random() < 0.5, t = nextTarget(pool(fruit ? "fruits" : "vegetables", level), recent);
      return { item: t, prompt: [say.name(t), "game.sort.fruits"], stimulus: { kind: "picture", img: t.img, label: t.name }, options: [basket("fruits", "menu-fruits", "Фрукты", fruit, ["cat.fruits"]), basket("vegetables", "menu-vegetables", "Овощи", !fruit, ["cat.vegetables"])], reveal: [say.about(t)] };
    }
    case "colorfind": {
      const keys = Object.keys(COLOURED).slice(0, level < 2 ? 4 : 8), key = pick(keys.filter((k) => !recent.includes(k))), t = byRef(pick(COLOURED[key]));
      const clash = key === "red" ? ["orange", "pink"] : key === "orange" ? ["red", "yellow", "brown"] : key === "pink" ? ["red", "purple"] : key === "purple" ? ["pink", "blue"] : key === "yellow" || key === "brown" ? ["orange"] : key === "blue" ? ["purple"] : [];
      const others = shuffle(Object.keys(COLOURED).filter((k) => k !== key && !clash.includes(k))).slice(0, choices(level) - 1).map((k) => byRef(pick(COLOURED[k])));
      return { item: { ...t, id: key, category: "colors" }, prompt: [`find.${key}`], stimulus: { kind: "picture", img: img(`colors-${key}`), label: key }, options: shuffle([option(t, true), ...others.map((i) => option(i, false))]), reveal: [say.name(t)] };
    }
    case "colorof": {
      const key = pick(Object.keys(COLOURED).filter((k) => !recent.includes(k))), thing = byRef(pick(COLOURED[key])), t = ITEMS.colors.find((i) => i.id === key)!;
      return { item: t, prompt: [say.name(thing), "game.colorof"], stimulus: { kind: "picture", img: thing.img, label: thing.name }, options: many(t, ITEMS.colors.filter((i) => i.id in COLOURED), Math.min(level, 3), choices(level)), reveal: [say.name(t)] };
    }
    case "lookalike": {
      const from = ITEMS.shapes.filter((i) => i.lookalike), t = nextTarget(from.slice(0, level < 3 ? 9 : 99), recent);
      return { item: t, prompt: ["game.lookalike"], stimulus: { kind: "picture", img: img(`like-${t.id}`), label: "Предмет" }, options: many(t, ITEMS.shapes, Math.min(level, 3), choices(level)), reveal: [say.name(t)] };
    }
    case "count": {
      const max = [3, 5, 7, 9, 10][level - 1], nums = ITEMS.numbers.slice(0, max), t = nextTarget(nums, recent), thing = pick(pool(pick(["fruits", "animals"] as const), 1));
      const near = shuffle(nums.filter((i) => i.id !== t.id)).slice(0, Math.min(choices(level), max) - 1);
      return { item: t, prompt: ["game.count"], stimulus: { kind: "crowd", img: thing.img, n: t.value!, label: thing.name }, options: [t, ...near].sort((a, b) => a.value! - b.value!).map((i) => option(i, i === t)), reveal: [say.name(t)] };
    }
    case "opposite": {
      const a = nextTarget(ITEMS.logic, recent), t = ITEMS.logic.find((i) => i.id === a.opposite)!;
      const rest = shuffle(ITEMS.logic.filter((i) => i.group !== t.group)).slice(0, choices(level) - 1);
      return { item: a, prompt: [say.about(a), say.question(t)], stimulus: { kind: "picture", img: a.img, label: a.name }, options: shuffle([option(t, true), ...rest.map((i) => option(i, false))]), reveal: [say.about(t)] };
    }
    case "pattern": {
      const src = pool(pick(["fruits", "colors", "shapes", "animals"] as const), 1), a = pick(src), b = pick(src.filter((i) => i !== a && !alike(i, a))), d = pick(src.filter((i) => i !== a && i !== b && !alike(i, a) && !alike(i, b)));
      const unit = level < 3 ? [a, b] : level < 4 ? [a, a, b] : pick([[a, b, d], [a, b, b]]);
      const len = unit.length * 2 - (level < 3 ? 1 : pick([0, 1])) + (level < 3 ? 1 : 0), seq = Array.from({ length: len + 1 }, (_, i) => unit[i % unit.length]), t = seq[len];
      return { prompt: ["game.pattern"], stimulus: { kind: "row", imgs: seq.slice(0, len).map((i) => i.img) }, options: shuffle([t, ...shuffle([a, b, d].filter((i) => i !== t))].slice(0, Math.min(3, choices(level)))).map((i) => option(i, i === t)), reveal: [say.name(t)] };
    }
    default: {
      const t = nextTarget(all, recent);
      return { item: t, prompt: [say.question(t)], options: many(t, c === "logic" ? ITEMS.logic : all, level), reveal: [say.name(t)] };
    }
  }
}
