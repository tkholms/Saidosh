"use client";
import { useEffect, useRef, useState } from "react";
import { Burst, Pic } from "@/components/ui";
import { useFit } from "@/components/useFit";
import { levelOf, nextTarget, pool } from "@/lib/adaptive";
import { audio } from "@/lib/audio";
import { ITEMS } from "@/lib/content";
import { say } from "@/lib/lines";
import { pick, shuffle } from "@/lib/random";
import { ask, encourage, praise } from "./feedback";
import type { GameProps } from "./types";

/** Tap numbers one after another, or the same thing from the smallest to the biggest. */
export function OrderGame({ game, category, recent, onSolved, setRepeat }: GameProps) {
  const [tiles] = useState(() => {
    const level = levelOf(category);
    if (game === "order") {
      const n = [3, 4, 5, 6, 8][level - 1], from = level < 4 ? 0 : pick([0, 0, 2, 5, 10]);
      return shuffle(ITEMS.numbers.slice(from, from + n).map((i, rank) => ({ rank, img: i.img, label: i.name, voice: [say.name(i)], scale: 1 })));
    }
    const n = [2, 3, 3, 4, 5][level - 1], thing = nextTarget(pool(pick(["animals", "objects", "fruits"] as const), 1), recent);
    return shuffle(Array.from({ length: n }, (_, rank) => ({ rank, img: thing.img, label: `${thing.name}, размер ${rank + 1}`, voice: [] as string[], scale: 0.34 + (0.66 * rank) / (n - 1) })));
  });
  const [next, setNext] = useState(0);
  const [wobble, setWobble] = useState<number | null>(null);
  const [hint, setHint] = useState(false);
  const misses = useRef(0), tries = useRef(0);
  const fit = useFit(tiles.length, { gap: 20, max: 260 });
  const question = `game.${game}`;

  useEffect(() => {
    setRepeat([question]);
    void ask([question]);
  }, [question, setRepeat]);

  const tap = async (t: (typeof tiles)[number]) => {
    if (t.rank < next || next === tiles.length) return;
    if (t.rank !== next) {
      misses.current++;
      tries.current++;
      setWobble(t.rank);
      setTimeout(() => setWobble(null), 600);
      setHint(tries.current >= 2);
      void encourage([], [], tries.current >= 2);
      return;
    }
    tries.current = 0;
    setHint(false);
    setNext(next + 1);
    if (next + 1 < tiles.length) {
      audio.fx("pop");
      mascotNod(t.voice);
      return;
    }
    await (t.voice.length ? audio.say(t.voice) : Promise.resolve());
    await praise();
    onSolved(misses.current > tiles.length / 2 ? 2 : misses.current ? 1 : 0);
  };
  return (
    <div className="board">
      <div className="options" ref={fit.ref}>
        <div style={fit.grid}>
          {tiles.map((t, i) => (
            <button key={t.rank} type="button" data-ok={t.rank === next} aria-label={t.label} onClick={() => void tap(t)} style={{ animationDelay: `${i * 70}ms` }} className={`card drop-in ${wobble === t.rank ? "wobble" : ""} ${t.rank < next ? "counted" : ""} ${hint && t.rank === next ? "hinted" : ""}`}>
              <Pic src={t.img} style={{ transform: `scale(${t.scale})` }} />
              {t.rank < next && <Burst />}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
const mascotNod = (voice: string[]) => void (voice.length && audio.say(voice));
