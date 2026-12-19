"use client";
import { useEffect, useRef, useState } from "react";
import { Burst, Icon, Pic } from "@/components/ui";
import { useFit } from "@/components/useFit";
import { audio } from "@/lib/audio";
import { ask, encourage, praise } from "./feedback";
import { makeRound, type Option, type Stimulus } from "./rounds";
import type { GameProps } from "./types";

function Show({ s }: { s: Stimulus }) {
  const fit = useFit(s.kind === "crowd" ? s.n : s.kind === "row" ? s.imgs.length + 1 : 1, { gap: 10, max: s.kind === "row" ? 140 : s.kind === "crowd" ? 190 : 300 });
  if (s.kind === "sound")
    return (
      <div className="stimulus" ref={fit.ref}>
        <button type="button" className="speaker" aria-label="Послушать ещё раз" onClick={() => void audio.say([s.clip])} style={{ width: Math.min(220, fit.size), height: Math.min(220, fit.size) }}><Icon.Sound /></button>
      </div>
    );
  const list = s.kind === "crowd" ? Array<string>(s.n).fill(s.img) : s.kind === "row" ? s.imgs : [s.img];
  return (
    <div className="stimulus" ref={fit.ref} role="img" aria-label={"label" in s ? s.label : "Ряд картинок"}>
      <div style={fit.grid}>
        {list.map((src, i) => (
          <div key={i} className="drop-in" style={{ animationDelay: `${i * 70}ms` }}><Pic src={src} className={s.kind === "shadow" ? "silhouette" : ""} /></div>
        ))}
        {s.kind === "row" && <div className="slot">?</div>}
      </div>
    </div>
  );
}

/** One question, several big pictures, one tap. Most games are this with different questions. */
export function ChoiceGame({ game, category, recent, onSolved, setRepeat }: GameProps) {
  const [round] = useState(() => makeRound(game, category, recent));
  const [wrong, setWrong] = useState<string[]>([]);
  const [wobble, setWobble] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);
  const done = useRef(false);
  const fit = useFit(round.options.length, { max: round.stimulus ? 240 : 320, gap: 22 });

  useEffect(() => {
    setRepeat(round.prompt);
    void ask(round.prompt);
  }, [round, setRepeat]);

  const tap = async (o: Option) => {
    if (done.current) return;
    if (o.ok) {
      done.current = true;
      setSolved(true);
      await praise(round.reveal);
      onSolved(wrong.length, round.item);
      return;
    }
    const next = [...wrong, o.key];
    setWrong(next);
    setWobble(o.key);
    setTimeout(() => setWobble(null), 600);
    const q = round.prompt.slice(-1);
    void encourage(o.voice, q, next.length >= 2);
  };

  return (
    <div className={`board ${round.stimulus ? "with-stimulus" : ""}`}>
      {round.stimulus && <Show s={round.stimulus} />}
      <div className="options" ref={fit.ref}>
        <div style={fit.grid}>
          {round.options.map((o, i) => (
            <button
              key={o.key}
              type="button"
              data-ok={o.ok}
              aria-label={o.label}
              onClick={() => void tap(o)}
              style={{ animationDelay: `${i * 80}ms` }}
              className={`card drop-in ${wobble === o.key ? "wobble" : ""} ${solved ? (o.ok ? "chosen" : "faded") : ""} ${!solved && o.ok && wrong.length >= 2 ? "hinted" : ""}`}
            >
              <Pic src={o.img} />
              {solved && o.ok && <Burst />}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
