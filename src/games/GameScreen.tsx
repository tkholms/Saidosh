"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Burst, Icon, Pic, RoundButton } from "@/components/ui";
import { report } from "@/lib/adaptive";
import { audio } from "@/lib/audio";
import { type CategoryId, img, type Item } from "@/lib/content";
import { say } from "@/lib/lines";
import { mascot } from "@/lib/mascotBus";
import { update } from "@/lib/store";
import { type GameId, GAMES, ROUNDS } from "./catalog";
import { ChoiceGame } from "./ChoiceGame";
import { Explore } from "./Explore";
import { MemoryGame } from "./MemoryGame";
import { MissingGame } from "./MissingGame";
import { OrderGame } from "./OrderGame";
import { PopGame } from "./PopGame";
import { PuzzleGame } from "./PuzzleGame";
import { ROUNDS_OF } from "./types";

const SPECIAL = { pop: PopGame, memory: MemoryGame, missing: MissingGame, puzzle: PuzzleGame, order: OrderGame, size: OrderGame } as const;

/** Runs any game: a few short rounds, then a small party and the choice to replay or go on. */
export function GameScreen({ category, game, setRepeat, go }: { category: CategoryId; game: GameId; setRepeat: (c: string[]) => void; go: (hash: string) => void }) {
  const total = ROUNDS_OF[game] ?? ROUNDS;
  const [run, setRun] = useState(0);
  const [step, setStep] = useState(0);
  const recent = useRef<string[]>([]);
  const alive = useRef(true);
  const party = step >= total;

  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; audio.stop(); };
  }, []);

  const onSolved = useCallback((mistakes: number, item?: Item) => {
    if (!alive.current) return;
    if (game !== "pop") report(category, mistakes, item);
    if (item) recent.current = [...recent.current, item.id].slice(-4);
    setStep((s) => s + 1);
  }, [category, game]);

  useEffect(() => {
    if (!party) return;
    update((s) => ({ games: { ...s.games, [`${category}.${game}`]: (s.games[`${category}.${game}`] ?? 0) + 1 } }));
    audio.fx("win");
    mascot.play("happy", 4.5);
    const line = [say.done()];
    setRepeat(line);
    void audio.say(line);
  }, [party, category, game, setRepeat]);

  if (game === "explore") return <Explore category={category} setRepeat={setRepeat} />;
  if (party) {
    const list = GAMES[category], next = list[(list.indexOf(game) + 1) % list.length];
    return (
      <div className="board party">
        <Burst big />
        <Pic src={img("ui-party")} className="party-pic drop-in" />
        <div className="party-buttons">
          <RoundButton tone="yellow" className="huge" aria-label="Играть ещё раз" onClick={() => { setStep(0); setRun(run + 1); }}><Icon.Again /></RoundButton>
          <RoundButton tone="green" className="huge" aria-label="Следующая игра" onClick={() => go(`${category}-${next}`)}><Icon.Next /></RoundButton>
        </div>
      </div>
    );
  }
  const Game = game in SPECIAL ? SPECIAL[game as keyof typeof SPECIAL] : ChoiceGame;
  return (
    <>
      <div className="steps" role="img" aria-label={`Шаг ${step + 1} из ${total}`}>{Array.from({ length: total }, (_, i) => <i key={i} className={i < step ? "on" : i === step ? "now" : ""} />)}</div>
      <Game key={`${run}.${step}`} game={game} category={category} recent={recent.current} onSolved={onSolved} setRepeat={setRepeat} />
    </>
  );
}
