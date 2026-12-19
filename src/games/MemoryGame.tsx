"use client";
import { useEffect, useRef, useState } from "react";
import { Burst, Pic } from "@/components/ui";
import { useFit } from "@/components/useFit";
import { levelOf, pool } from "@/lib/adaptive";
import { audio, wait } from "@/lib/audio";
import { alike, type Item } from "@/lib/content";
import { say } from "@/lib/lines";
import { mascot } from "@/lib/mascotBus";
import { shuffle } from "@/lib/random";
import { ask, praise } from "./feedback";
import type { GameProps } from "./types";

interface Card { key: string; item: Item }

/** Find pairs. At the first level the cards lie face up, so it is simply "find two the same". */
export function MemoryGame({ category, onSolved, setRepeat }: GameProps) {
  const [level] = useState(() => levelOf(category));
  const [cards] = useState<Card[]>(() => {
    const items: Item[] = [];
    for (const i of shuffle(pool(category, level))) if (items.length < [2, 3, 4, 6, 8][level - 1] && !items.some((j) => alike(i, j))) items.push(i);
    return shuffle(items.flatMap((item) => [0, 1].map((n) => ({ key: `${item.id}-${n}`, item }))));
  });
  const faceUp = level === 1;
  const [peek, setPeek] = useState(!faceUp);
  const [open, setOpen] = useState<string[]>([]);
  const [found, setFound] = useState<string[]>([]);
  const busy = useRef(false);
  const misses = useRef(0);
  const fit = useFit(cards.length, { gap: 18, max: 240 });

  useEffect(() => {
    let dead = false;
    setRepeat(["game.memory"]);
    (async () => {
      await ask(faceUp ? ["game.memory"] : ["game.look"]);
      if (faceUp || dead) return;
      await wait(900);
      if (dead) return;
      audio.fx("flip");
      setPeek(false);
      void audio.say(["game.memory"]);
    })();
    return () => { dead = true; };
  }, [faceUp, setRepeat]);

  const tap = async (c: Card) => {
    if (busy.current || peek || found.includes(c.item.id) || open.includes(c.key)) return;
    audio.fx("flip");
    if (!open.length) {
      setOpen([c.key]);
      void audio.say([say.name(c.item)]);
      return;
    }
    const first = cards.find((x) => x.key === open[0])!;
    setOpen([first.key, c.key]);
    busy.current = true;
    if (first.item.id === c.item.id) {
      const all = [...found, c.item.id];
      audio.fx("good");
      mascot.play("happy", 1.4);
      await audio.say([say.name(c.item)]);
      setFound(all);
      setOpen([]);
      busy.current = false;
      if (all.length * 2 === cards.length) {
        await praise();
        onSolved(misses.current > cards.length ? 2 : misses.current > cards.length / 2 ? 1 : 0);
      }
    } else {
      misses.current++;
      mascot.play("encourage", 1.6);
      await audio.say([say.name(c.item)]);
      await wait(500);
      setOpen([]);
      busy.current = false;
    }
  };

  return (
    <div className="board">
      <div className="options" ref={fit.ref}>
        <div style={fit.grid}>
          {cards.map((c, i) => {
            const got = found.includes(c.item.id), up = faceUp || peek || got || open.includes(c.key);
            return (
              <button key={c.key} type="button" data-pair={c.item.id} aria-label={up ? c.item.name : "Закрытая карточка"} onClick={() => void tap(c)} className={`flip drop-in ${up ? "up" : ""} ${got ? "got" : ""} ${open.includes(c.key) ? "held" : ""}`} style={{ animationDelay: `${i * 50}ms` }}>
                <span className="flip-in">
                  <span className="face back" />
                  <span className="face front"><Pic src={c.item.img} /></span>
                </span>
                {got && <Burst />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
