"use client";
import { useEffect, useState } from "react";
import { Burst, Pic } from "@/components/ui";
import { useFit } from "@/components/useFit";
import { choices, distractors, levelOf, nextTarget, pool } from "@/lib/adaptive";
import { audio, wait } from "@/lib/audio";
import type { Item } from "@/lib/content";
import { say } from "@/lib/lines";
import { shuffle } from "@/lib/random";
import { ask, encourage, praise } from "./feedback";
import type { GameProps } from "./types";

/** Look at a few objects, the curtain closes, one is gone: which one? */
export function MissingGame({ category, recent, onSolved, setRepeat }: GameProps) {
  const [set] = useState(() => {
    const level = levelOf(category), from = pool(category, level), target = nextTarget(from, recent);
    const shown = shuffle([target, ...distractors(target, from, [1, 2, 3, 4, 5][level - 1], Math.min(level, 3))]);
    const extra = distractors(target, from.filter((i) => !shown.includes(i) || i === target), choices(level) - 1, Math.min(level, 3));
    return { target, shown, options: shuffle([target, ...extra]) };
  });
  const [phase, setPhase] = useState<"look" | "closed" | "guess" | "solved">("look");
  const [wrong, setWrong] = useState<string[]>([]);
  const [wobble, setWobble] = useState<string | null>(null);
  const question = category === "animals" ? "game.missing.animals" : "game.missing";
  const top = useFit(set.shown.length, { gap: 18, max: 200 });
  const bottom = useFit(set.options.length, { gap: 20, max: 220 });

  useEffect(() => {
    let dead = false;
    setRepeat(["game.look"]);
    (async () => {
      await ask(["game.look"]);
      await wait(1100 + set.shown.length * 450);
      if (dead) return;
      audio.fx("flip");
      setPhase("closed");
      await wait(1100);
      if (dead) return;
      setPhase("guess");
      setRepeat([question]);
      void ask([question]);
    })();
    return () => { dead = true; };
  }, [question, set, setRepeat]);

  const tap = async (i: Item) => {
    if (phase !== "guess") return;
    if (i.id === set.target.id) {
      setPhase("solved");
      await praise([say.name(i)]);
      onSolved(wrong.length, set.target);
    } else {
      const next = [...wrong, i.id];
      setWrong(next);
      setWobble(i.id);
      setTimeout(() => setWobble(null), 600);
      void encourage([say.name(i)], [question], next.length >= 2);
    }
  };
  const hide = phase === "closed" || phase === "guess";
  return (
    <div className="board with-stimulus">
      <div className={`stimulus curtain-box ${phase === "closed" ? "closed" : ""}`} ref={top.ref}>
        <div style={top.grid}>
          {set.shown.map((i) => (i === set.target && hide ? <div key={i.id} className="slot">?</div> : <div key={i.id} className={i === set.target && phase === "solved" ? "chosen" : ""}><Pic src={i.img} label={i.name} /></div>))}
        </div>
        <span className="curtain left" /><span className="curtain right" />
      </div>
      <div className="options" ref={bottom.ref}>
        {(phase === "guess" || phase === "solved") && (
          <div style={bottom.grid}>
            {set.options.map((i, k) => (
              <button key={i.id} type="button" data-ok={i === set.target} aria-label={i.name} onClick={() => void tap(i)} style={{ animationDelay: `${k * 80}ms` }} className={`card drop-in ${wobble === i.id ? "wobble" : ""} ${phase === "solved" ? (i === set.target ? "chosen" : "faded") : ""} ${phase === "guess" && i === set.target && wrong.length >= 2 ? "hinted" : ""}`}>
                <Pic src={i.img} />
                {phase === "solved" && i === set.target && <Burst />}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
