import type { Mood } from "@/characters/animator";
type L = (m: Mood, seconds?: number) => void;
const ls = new Set<L>();
/** Lets any screen ask the mascot to react, without passing refs around. */
export const mascot = {
  play: (m: Mood, seconds?: number) => ls.forEach((l) => l(m, seconds)),
  on: (l: L) => (ls.add(l), () => void ls.delete(l)),
};
