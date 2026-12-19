"use client";
import { useEffect, useState } from "react";
import { Burst, Icon, Pic, RoundButton } from "@/components/ui";
import { useFit } from "@/components/useFit";
import { audio } from "@/lib/audio";
import { type CategoryId, type Item, ITEMS } from "@/lib/content";
import { say } from "@/lib/lines";
import { mascot } from "@/lib/mascotBus";

/** Free exploration: tap anything to see it big, hear its name, its sound and one short fact. */
export function Explore({ category, setRepeat }: { category: CategoryId; setRepeat: (c: string[]) => void }) {
  const all = ITEMS[category];
  const [page, setPage] = useState(0);
  const [big, setBig] = useState<number | null>(null);
  const [per, setPer] = useState(6);
  const pages = Math.ceil(all.length / per), at = Math.min(page, pages - 1);
  const fit = useFit(per, { gap: 18, max: 230 }), { w, h } = fit.box;
  const want = !w ? 6 : h < 330 ? 4 : w < 480 ? (h > 520 ? 8 : 6) : w > 900 && h > 560 ? 12 : 9;
  useEffect(() => setPer(want), [want]);

  useEffect(() => {
    setRepeat(["game.explore"]);
    void audio.say(["game.explore"]);
  }, [setRepeat]);

  const tell = (i: Item) => {
    const s = say.sound(i), clips = [say.name(i), ...(s ? [s] : []), say.about(i)];
    setRepeat(clips);
    mascot.play("encourage", 1.8);
    void audio.say(clips);
  };
  const show = (n: number) => {
    const k = (n + all.length) % all.length;
    setBig(k);
    setPage(Math.floor(k / per));
    tell(all[k]);
  };
  return (
    <div className="board explore">
      <div className="options" ref={fit.ref}>
        <div style={fit.grid} key={at}>
          {all.slice(at * per, at * per + per).map((i, k) => (
            <button key={i.id} type="button" data-ok aria-label={i.name} className="card drop-in" style={{ animationDelay: `${k * 45}ms` }} onClick={() => { audio.fx("pop"); show(at * per + k); }}><Pic src={i.img} /></button>
          ))}
        </div>
      </div>
      <div className="pager">
        <RoundButton aria-label="Назад" onClick={() => setPage((at + pages - 1) % pages)} style={{ transform: "scaleX(-1)" }}><Icon.Next /></RoundButton>
        <span className="dots" aria-hidden>{Array.from({ length: pages }, (_, i) => <i key={i} className={i === at ? "on" : ""} />)}</span>
        <RoundButton aria-label="Вперёд" onClick={() => setPage((at + 1) % pages)}><Icon.Next /></RoundButton>
      </div>
      {big !== null && (
        <div className="lightbox" role="dialog" aria-label={all[big].name} onClick={() => { audio.stop(); setRepeat(["game.explore"]); setBig(null); }}>
          <RoundButton aria-label="Предыдущая картинка" className="side" style={{ transform: "scaleX(-1)" }} onClick={(e) => { e.stopPropagation(); show(big - 1); }}><Icon.Next /></RoundButton>
          <button key={big} type="button" className="card big drop-in" aria-label={`${all[big].name}. Послушать ещё раз`} onClick={(e) => { e.stopPropagation(); audio.fx("tap"); tell(all[big]); }}>
            <Pic src={all[big].img} />
            <span className="caption">{all[big].name}</span>
            <Burst />
          </button>
          <RoundButton aria-label="Следующая картинка" className="side" onClick={(e) => { e.stopPropagation(); show(big + 1); }}><Icon.Next /></RoundButton>
        </div>
      )}
    </div>
  );
}
