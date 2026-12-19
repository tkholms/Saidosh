import colors from "@content/colors.json";
import fruits from "@content/fruits.json";
import vegetables from "@content/vegetables.json";
import animals from "@content/animals.json";
import objects from "@content/objects.json";
import shapes from "@content/shapes.json";
import numbers from "@content/numbers.json";
import sounds from "@content/sounds.json";
import logic from "@content/logic.json";

export const CATEGORY_IDS = ["colors", "fruits", "vegetables", "animals", "objects", "shapes", "numbers", "sounds", "logic"] as const;
export type CategoryId = (typeof CATEGORY_IDS)[number];

export interface Item {
  id: string;
  category: CategoryId;
  name: string;
  description: string;
  question: string;
  group: string;
  img: string;
  color?: string;
  hex?: string;
  value?: number;
  /** Key of a recorded or synthesised effect in the sfx pack. */
  sound?: string;
  /** The sound is spoken by the mascot instead, e.g. «Иго-го!». */
  voiceSound?: string;
  opposite?: string;
  /** An everyday thing that has this shape. */
  lookalike?: string;
}

/** Relative to the page, so the app also works when it is hosted in a sub-folder. */
export const asset = (p: string) => `assets/${p}`;
const packed = new Map<string, string>();
export const img = (name: string) => packed.get(name) ?? asset(`img/${name}.webp`);

/**
 * Some hosts accept only a limited number of files. A build made with
 * NEXT_PUBLIC_IMAGE_PACKS=<n> reads the pictures from n JSON bundles instead (scripts/bundle-preview.mjs).
 */
export async function loadImagePacks() {
  const n = Number(process.env.NEXT_PUBLIC_IMAGE_PACKS ?? 0);
  await Promise.all(Array.from({ length: n }, async (_, i) => {
    const pack = (await (await fetch(asset(`pictures-${i}.json`))).json()) as { name: string; webp: string }[];
    for (const { name, webp } of pack) packed.set(name, URL.createObjectURL(new Blob([Uint8Array.from(atob(webp), (c) => c.charCodeAt(0))], { type: "image/webp" })));
  }));
}

type Raw = Omit<Item, "category" | "img"> & { accent?: string; image?: string };
const load = (category: CategoryId, raw: unknown): Item[] =>
  (raw as Raw[]).map((r) => ({ ...r, category, get img() { return img(/^[ls]-/.test(r.id) ? r.id : `${category}-${r.id}`); } }));

export const ITEMS: Record<CategoryId, Item[]> = {
  colors: load("colors", colors),
  fruits: load("fruits", fruits),
  vegetables: load("vegetables", vegetables),
  animals: load("animals", animals),
  objects: load("objects", objects),
  shapes: load("shapes", shapes),
  numbers: load("numbers", numbers),
  sounds: load("sounds", sounds),
  logic: load("logic", logic),
};

export interface CategoryTheme { label: string; main: string; dark: string; card: string }
export const THEME: Record<CategoryId, CategoryTheme> = {
  colors: { label: "Цвета", main: "#ff7eb0", dark: "#d94f86", card: "#e3eaff" },
  fruits: { label: "Фрукты", main: "#ffb02e", dark: "#d98500", card: "#fffaf0" },
  vegetables: { label: "Овощи", main: "#66c24f", dark: "#3f9530", card: "#fbfff3" },
  animals: { label: "Животные", main: "#35bfa4", dark: "#1a8f78", card: "#f6fffb" },
  objects: { label: "Предметы", main: "#ff8e5e", dark: "#d95f2e", card: "#fffaf5" },
  shapes: { label: "Фигуры", main: "#9478f5", dark: "#694ccc", card: "#fbf9ff" },
  numbers: { label: "Цифры", main: "#2fb3dc", dark: "#1584a8", card: "#f5fcff" },
  sounds: { label: "Звуки", main: "#f4667c", dark: "#c43c54", card: "#fff8f9" },
  logic: { label: "Логика", main: "#4d8df0", dark: "#2c65c2", card: "#f7faff" },
};

/** Pairs that look or sound alike: they never meet in early levels. */
const LOOKALIKES: string[][] = [
  ["s-rain", "s-drops"], ["s-wind", "s-sea", "s-plane", "s-heli", "s-rain", "s-fire"], ["circle", "oval", "sphere"], ["square", "cube", "rectangle"],
  ["cone", "triangle", "pyramid"], ["pentagon", "hexagon", "octagon", "circle"], ["trapezoid", "rectangle", "semicircle"], ["rhombus", "square"],
  ["orange", "apricot", "peach", "mango", "persimmon"], ["raspberry", "blackberry"], ["plum", "fig"], ["yellow", "beige", "gold", "lemon"],
  ["beige", "white", "silver", "gray"], ["burgundy", "brown", "red"], ["orange", "red"], ["radish", "beet", "turnip"], ["cucumber", "zucchini"], ["cabbage", "lettuce", "cauliflower"],
  ["potato", "batat", "onion"], ["tomato", "pumpkin"], ["n6", "n9"], ["n1", "n7"], ["n12", "n20"], ["s-bell", "s-alarm"], ["s-keys", "s-teeth", "s-maracas"],
  ["s-birds", "s-cricket", "s-flute"], ["tiger", "cat"], ["sheep", "goat"], ["l-few", "l-many"],
];
export const alike = (a: Item, b: Item) =>
  (a.category === "colors" && b.category === "colors" && a.group === b.group) || LOOKALIKES.some((s) => s.includes(a.id) && s.includes(b.id));

/** Things that clearly have one colour, for the colour games. */
export const COLOURED: Record<string, string[]> = {
  red: ["fruits:apple", "fruits:strawberry", "vegetables:tomato", "fruits:cherry", "objects:car", "objects:balloon"],
  orange: ["fruits:orange", "vegetables:carrot", "vegetables:pumpkin", "fruits:apricot", "fruits:persimmon"],
  yellow: ["fruits:banana", "fruits:lemon", "vegetables:corn", "objects:key"],
  green: ["vegetables:cucumber", "vegetables:broccoli", "vegetables:peas", "vegetables:lettuce", "objects:tshirt", "animals:turtle"],
  blue: ["objects:cap", "objects:bucket", "objects:dress"],
  purple: ["vegetables:eggplant", "fruits:grape", "fruits:plum"],
  pink: ["fruits:raspberry", "animals:pig", "objects:soap"],
  brown: ["vegetables:potato", "objects:chair", "objects:door", "animals:monkey"],
};
export const byRef = (ref: string): Item => {
  const [c, id] = ref.split(":");
  return ITEMS[c as CategoryId].find((i) => i.id === id)!;
};
