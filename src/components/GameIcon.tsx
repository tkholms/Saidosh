"use client";
import type { CategoryId } from "@/lib/content";
import { img, ITEMS } from "@/lib/content";
import type { GameId } from "@/games/catalog";
import { Pic } from "./ui";

/** A tiny picture of the game itself, so a child can choose without reading. */
export function GameIcon({ game, category, at = 0 }: { game: GameId; category: CategoryId; at?: number }) {
  const src = category === "logic" && !["explore", "find", "opposite"].includes(game) ? ITEMS.animals : ITEMS[category];
  const [a, b, c] = [0, 1, 2].map((k) => src[(at * 2 + k) % Math.min(src.length, 14)]);
  const P = ({ s, x, y, w, r = 0, cls = "" }: { s: string; x: number; y: number; w: number; r?: number; cls?: string }) => (
    <Pic src={s} className={cls} style={{ position: "absolute", left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${w}%`, transform: `rotate(${r}deg)` }} />
  );
  const badge = (s: string) => <P s={img(s)} x={56} y={54} w={44} />;
  const body = () => {
    switch (game) {
      case "explore": return <><P s={a.img} x={4} y={8} w={50} r={-8} /><P s={b.img} x={46} y={2} w={50} r={8} /><P s={c.img} x={26} y={44} w={54} /></>;
      case "pop": return <><P s={a.img} x={22} y={24} w={46} /><span className="mini-bubble" /><P s={img("ui-bubbles")} x={60} y={2} w={38} /></>;
      case "find": return <><P s={a.img} x={4} y={6} w={66} />{badge("ui-magnifier")}</>;
      case "same": return <><P s={b.img} x={0} y={22} w={54} /><P s={b.img} x={46} y={22} w={54} /></>;
      case "shadow": return <><P s={a.img} x={42} y={34} w={58} cls="silhouette" /><P s={a.img} x={2} y={4} w={60} /></>;
      case "sound": return <><P s={a.img} x={2} y={6} w={64} />{badge("ui-speaker")}</>;
      case "sort": return <><P s={img(category === "animals" ? "ui-house" : category === "objects" ? "ui-toybox" : "ui-basket")} x={22} y={34} w={64} /><P s={src[0].img} x={4} y={0} w={46} /></>;
      case "colorfind": return <><P s={img("fruits-apple")} x={2} y={6} w={60} /><P s={img("colors-red")} x={48} y={46} w={50} /></>;
      case "colorof": return <><P s={img("fruits-banana")} x={2} y={4} w={58} /><P s={img("colors-yellow")} x={46} y={44} w={54} /></>;
      case "lookalike": return <><P s={img("like-ring")} x={0} y={4} w={58} /><P s={img("shapes-ring")} x={44} y={40} w={56} /></>;
      case "count": return <><P s={img("fruits-apple")} x={0} y={4} w={38} /><P s={img("fruits-apple")} x={32} y={4} w={38} /><P s={img("numbers-n2")} x={36} y={40} w={58} /></>;
      case "opposite": return <><P s={img("l-big")} x={0} y={14} w={72} /><P s={img("l-small")} x={42} y={26} w={62} /></>;
      case "pattern": return <><P s={img("fruits-apple")} x={0} y={34} w={32} /><P s={img("fruits-banana")} x={32} y={34} w={32} /><P s={img("fruits-apple")} x={66} y={34} w={32} /></>;
      case "odd": return <><P s={a.img} x={2} y={2} w={48} /><P s={a.img} x={50} y={2} w={48} /><P s={category === "colors" || category === "numbers" || category === "shapes" ? b.img : img("objects-car")} x={24} y={46} w={52} /></>;
      case "missing": return <><P s={a.img} x={0} y={10} w={52} /><span className="mini-slot">?</span></>;
      case "puzzle": return <><P s={a.img} x={4} y={4} w={66} />{badge("ui-puzzle")}</>;
      case "memory": return <><span className="mini-card" style={{ left: "6%", top: "14%", transform: "rotate(-8deg)" }} /><span className="mini-card open" style={{ left: "46%", top: "22%", transform: "rotate(7deg)" }}><Pic src={a.img} /></span></>;
      case "order": return <><P s={img("numbers-n1")} x={0} y={0} w={46} /><P s={img("numbers-n2")} x={28} y={26} w={46} /><P s={img("numbers-n3")} x={56} y={52} w={46} /></>;
      case "size": return <><P s={b.img} x={0} y={56} w={24} /><P s={b.img} x={20} y={38} w={38} /><P s={b.img} x={46} y={18} w={56} /></>;
    }
  };
  return <span className="game-icon">{body()}</span>;
}
