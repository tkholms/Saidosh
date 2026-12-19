import type { CategoryId } from "@/lib/content";

export type GameId =
  | "explore" | "pop" | "find" | "same" | "shadow" | "sound" | "sort" | "colorfind" | "colorof" | "lookalike" | "count"
  | "opposite" | "pattern" | "odd" | "missing" | "puzzle" | "memory" | "order" | "size";

/** Which games every category offers, easiest first. Nothing is locked. */
export const GAMES: Record<CategoryId, GameId[]> = {
  colors: ["explore", "pop", "find", "same", "colorfind", "colorof", "odd", "missing", "memory"],
  fruits: ["explore", "pop", "find", "same", "shadow", "sort", "odd", "missing", "puzzle", "memory"],
  vegetables: ["explore", "pop", "find", "same", "shadow", "sort", "odd", "missing", "puzzle", "memory"],
  animals: ["explore", "pop", "sound", "find", "same", "shadow", "sort", "missing", "puzzle", "memory"],
  objects: ["explore", "pop", "find", "same", "shadow", "sort", "odd", "missing", "puzzle", "memory"],
  shapes: ["explore", "pop", "find", "same", "shadow", "lookalike", "odd", "missing", "puzzle", "memory"],
  numbers: ["explore", "pop", "find", "count", "same", "order", "shadow", "missing", "memory"],
  sounds: ["explore", "sound", "pop", "find", "same", "shadow", "odd", "missing", "memory"],
  logic: ["explore", "find", "opposite", "size", "odd", "pattern", "sort", "puzzle", "memory"],
};

/** Spoken for adults and screen readers only; children follow the voice. */
export const GAME_LABEL: Record<GameId, string> = {
  explore: "Смотри и слушай", pop: "Пузырики", find: "Найди", same: "Такая же картинка", shadow: "Чья тень", sound: "Угадай звук",
  sort: "Разложи по местам", colorfind: "Найди цвет", colorof: "Какого цвета", lookalike: "На что похоже", count: "Посчитай", opposite: "Наоборот",
  pattern: "Что дальше", odd: "Что лишнее", missing: "Что пропало", puzzle: "Пазл", memory: "Найди пару", order: "По порядку", size: "От маленького к большому",
};

export const ROUNDS = 5;
