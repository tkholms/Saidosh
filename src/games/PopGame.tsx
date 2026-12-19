"use client";
import { useEffect, useState } from "react";
import { Burst, Pic } from "@/components/ui";
import { useFit } from "@/components/useFit";
import { levelOf, pool } from "@/lib/adaptive";
import { audio, wait } from "@/lib/audio";
import type { Item } from "@/lib/content";
import { say } from "@/lib/lines";
import { mascot } from "@/lib/mascotBus";
import { shuffle } from "@/lib/random";
import { praise } from "./feedback";
import type { GameProps } from "./types";

/** Pure cause and effect for the youngest: every tap pops a bubble and names what was inside. */
export function PopGame({ category, recent, onSolved, setRepeat }: GameProps) {
  const [items] = useState<Item[]>(() => {
    const level = levelOf(category), from = pool(category, level);
    return shuffle(from.filter((i) => !recent.includes(i.id))).slice(0, [3, 4, 5, 6, 6][level - 1]);
  });
  const [popped, setPopped] = useState<string[]>([]);
  const fit = useFit(items.length, { gap: 26, max: 260 });

  useEffect(() => {
    setRepeat(["game.pop"]);
    mascot.play("encourage", 2);
    void audio.say(["game.pop"]);
  }, [setRepeat]);

  const tap = async (i: Item) => {
    if (popped.includes(i.id)) return void audio.say([say.name(i)]);
    audio.fx("pop");
    const next = [...popped, i.id];
    setPopped(next);
    const heard = await audio.say([say.name(i)]);
    if (next.length < items.length || !heard) return;
    await wait(150);
    await praise();
    onSolved(0);
  };

  return (
    <div className="board">
      <div className="options" ref={fit.ref}>
        <div style={fit.grid}>
          {items.map((i, k) => (
            <button key={i.id} type="button" data-ok aria-label={popped.includes(i.id) ? i.name : "Пузырик"} onClick={() => void tap(i)} className={`bubble ${popped.includes(i.id) ? "popped" : ""}`} style={{ animationDelay: `${k * -0.7}s` }}>
              <Pic src={i.img} />
              <span className="bubble-skin" />
              {popped.includes(i.id) && <Burst />}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
