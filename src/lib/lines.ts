import type { Item } from "./content";
import { pick } from "./random";
/** Names of voice clips. */
const of = (i: Item, part: string) => `${i.category}/${i.id}.${part}`;
export const say = {
  name: (i: Item) => of(i, "n"),
  question: (i: Item) => of(i, "q"),
  about: (i: Item) => of(i, "d"),
  /** The characteristic sound of an object: a recording or the mascot imitating it. */
  sound: (i: Item) => (i.sound ? `fx:${i.sound}` : i.voiceSound ? of(i, "s") : null),
  praise: () => `praise${pick([1, 2, 3, 4, 5, 6, 7, 8])}`,
  encourage: () => `encourage${pick([1, 2, 3, 4, 5])}`,
  done: () => `done${pick([1, 2, 3])}`,
};
export const hasSound = (i: Item) => !!(i.sound || i.voiceSound);
