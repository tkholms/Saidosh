"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Burst, Pic } from "@/components/ui";
import { useFit } from "@/components/useFit";
import { levelOf, nextTarget, pool } from "@/lib/adaptive";
import { audio } from "@/lib/audio";
import { asset } from "@/lib/content";
import { say } from "@/lib/lines";
import { pick, shuffle } from "@/lib/random";
import { ask, encourage, praise } from "./feedback";
import type { GameProps } from "./types";

const GRID: [cols: number, rows: number][] = [[2, 1], [2, 2], [2, 2], [3, 2], [3, 3]];

/** The glowing gap shows where to look; the child taps the piece that fits. No dragging. */
export function PuzzleGame({ category, recent, onSolved, setRepeat }: GameProps) {
  const [{ item, cols, rows }] = useState(() => {
    const level = levelOf(category), [cols, rows] = GRID[level - 1];
    return { item: nextTarget(pool(category === "logic" ? pick(["animals", "fruits", "objects"] as const) : category, level), recent), cols, rows };
  });
  const n = cols * rows;
  const [order] = useState(() => shuffle(Array.from({ length: n }, (_, i) => i)));
  const [placed, setPlaced] = useState(0);
  const [wobble, setWobble] = useState<number | null>(null);
  const tries = useRef(0);
  const misses = useRef(0);
  const want = order[placed];
  const done = placed === n;
  const offer = useMemo(() => (done ? [] : shuffle([want, ...shuffle(order.slice(placed + 1)).slice(0, Math.min(2, n - 1))])), [done, n, order, placed, want]);
  const pic = useFit(1, { max: 520 });
  const tray = useFit(Math.max(1, offer.length), { gap: 20, max: 200, ratio: cols === 2 && rows === 1 ? 1.5 : 1 });

  useEffect(() => {
    setRepeat(["game.puzzle"]);
    void ask(["game.puzzle"]);
  }, [setRepeat]);

  const Piece = ({ i }: { i: number }) => (
    <span className="piece" style={{ backgroundImage: `url(${asset(`bg/${item.category}.webp`)})`, backgroundSize: `${cols * 100}% ${rows * 100}%`, backgroundPosition: `${cols > 1 ? ((i % cols) / (cols - 1)) * 100 : 0}% ${rows > 1 ? (Math.floor(i / cols) / (rows - 1)) * 100 : 0}%` }}>
      <Pic src={item.img} style={{ position: "absolute", width: `${cols * 88}%`, height: `${rows * 88}%`, left: `${-(i % cols) * 100 + cols * 6}%`, top: `${-Math.floor(i / cols) * 100 + rows * 6}%`, maxWidth: "none" }} />
    </span>
  );

  const tap = async (i: number) => {
    if (done) return;
    if (i !== want) {
      tries.current++;
      misses.current++;
      setWobble(i);
      setTimeout(() => setWobble(null), 600);
      void encourage([], [], tries.current >= 2);
      return;
    }
    tries.current = 0;
    audio.fx("pop");
    setPlaced(placed + 1);
    if (placed + 1 === n) {
      await praise([say.name(item), say.about(item)]);
      onSolved(misses.current > n / 2 ? 2 : misses.current ? 1 : 0, item);
    }
  };

  return (
    <div className="board with-stimulus puzzle">
      <div className="stimulus" ref={pic.ref}>
        <div className={`frame ${done ? "chosen" : ""}`} style={{ width: pic.size, height: pic.size, gridTemplateColumns: `repeat(${cols},1fr)`, gridTemplateRows: `repeat(${rows},1fr)` }}>
          {Array.from({ length: n }, (_, i) => {
            const at = order.indexOf(i);
            return <span key={i} className={`gap ${i === want ? "next" : ""}`}>{at < placed && <span className="placed"><Piece i={i} /></span>}</span>;
          })}
          {done && <Burst big />}
        </div>
      </div>
      <div className="options" ref={tray.ref}>
        <div style={tray.grid}>
          {offer.map((i) => (
            <button key={i} type="button" data-ok={i === want} aria-label={`Кусочек ${i + 1}`} onClick={() => void tap(i)} className={`tray-piece drop-in ${wobble === i ? "wobble" : ""} ${tries.current >= 2 && i === want ? "hinted" : ""}`}><Piece i={i} /></button>
          ))}
        </div>
      </div>
    </div>
  );
}
