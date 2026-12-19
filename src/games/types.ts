import type { CategoryId, Item } from "@/lib/content";
import type { GameId } from "./catalog";
export interface GameProps {
  game: GameId;
  category: CategoryId;
  recent: string[];
  /** Called once the round is solved and the praise was heard. */
  onSolved: (mistakes: number, item?: Item) => void;
  /** What to say again when the child taps the mascot or waits. */
  setRepeat: (clips: string[]) => void;
}
export const ROUNDS_OF: Partial<Record<GameId, number>> = { memory: 2, puzzle: 3, pop: 3, order: 3, size: 3 };
