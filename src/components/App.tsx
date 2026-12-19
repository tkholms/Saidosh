"use client";
import { Component, type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import type { CharacterId } from "@/characters/models";
import { GAME_LABEL, GAMES, type GameId } from "@/games/catalog";
import { GameScreen } from "@/games/GameScreen";
import { audio } from "@/lib/audio";
import { asset, CATEGORY_IDS, type CategoryId, img, ITEMS, loadImagePacks, THEME } from "@/lib/content";
import { mascot } from "@/lib/mascotBus";
import { pick } from "@/lib/random";
import { loadProgress, progress, update, useProgress } from "@/lib/store";
import { GameIcon } from "./GameIcon";
import { Mascot, MASCOT_NAME } from "./Mascot";
import { OfflineBadge, useOffline } from "./Offline";
import { Icon, Pic, RoundButton } from "./ui";
import { useFit } from "./useFit";

type Screen = { at: "friends" } | { at: "menu" } | { at: "category"; category: CategoryId } | { at: "game"; category: CategoryId; game: GameId };
const FRIENDS: CharacterId[] = ["saidosh", "lola", "robik"];

/** Plain hashes: the phone's back button works and a screen survives a reload. */
function parse(hash: string): Screen {
  const [c, g] = hash.replace("#", "").split("-") as [CategoryId, GameId];
  if (!progress().character || hash === "#friends") return { at: "friends" };
  if (CATEGORY_IDS.includes(c)) return g && GAMES[c].includes(g) ? { at: "game", category: c, game: g } : { at: "category", category: c };
  return { at: "menu" };
}
const go = (h: string) => { if (location.hash !== `#${h}`) location.hash = h; };

export function App() {
  const p = useProgress();
  const [ready, setReady] = useState(false);
  const [started, setStarted] = useState(false);
  const [screen, setScreen] = useState<Screen>({ at: "menu" });
  const offline = useOffline();
  const repeat = useRef<string[]>(["menu1"]);
  const touched = useRef(Date.now());
  const setRepeat = useCallback((c: string[]) => { repeat.current = c; touched.current = Date.now(); }, []);

  useEffect(() => {
    void (async () => {
      await Promise.all([loadProgress(), loadImagePacks().catch(() => undefined)]);
      audio.character = progress().character ?? "saidosh";
      audio.preload("sfx");
      audio.preload(`${audio.character}/common`);
      audio.preload("music-menu");
      await Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 2500))]);
      setReady(true);
    })();
    const onHash = () => setScreen(parse(location.hash));
    addEventListener("hashchange", onHash);
    const block = (e: Event) => e.preventDefault();
    document.addEventListener("contextmenu", block);
    document.addEventListener("gesturestart", block);
    const touch = () => { touched.current = Date.now(); };
    addEventListener("pointerdown", touch, true);
    return () => { removeEventListener("hashchange", onHash); document.removeEventListener("contextmenu", block); document.removeEventListener("gesturestart", block); removeEventListener("pointerdown", touch, true); };
  }, []);

  // after a quiet moment the mascot gently repeats what to do, then waits longer and longer
  useEffect(() => {
    if (!started) return;
    let n = 0, last = touched.current;
    const t = setInterval(() => {
      if (touched.current !== last) { last = touched.current; n = 0; }
      if (document.hidden || audio.speaking || n > 2 || Date.now() - touched.current < 13000 * (n * 1.5 + 1)) return;
      n++;
      mascot.play("greet", 2);
      void audio.say(repeat.current);
    }, 1000);
    return () => clearInterval(t);
  }, [started]);

  const where = screen.at === "game" || screen.at === "category" ? screen.category : null;
  useEffect(() => {
    if (!started) return;
    void audio.playMusic(screen.at === "game" ? "music-play" : "music-menu");
    if (where) {
      audio.preload(audio.voicePack(where));
      update((s) => ({ visited: { ...s.visited, [where]: Date.now() } }));
      setRepeat(["menu2"]);
      // warm up the pictures of this topic
      ITEMS[where].forEach((i) => { new Image().src = i.img; });
    } else setRepeat([screen.at === "friends" ? "choose" : "menu1"]);
  }, [screen.at, where, started, setRepeat, p.character]);

  const start = () => {
    audio.unlock();
    audio.fx("sparkle");
    const s = parse(location.hash);
    setScreen(s);
    setStarted(true);
    if (s.at === "friends") void audio.say(["choose"]);
    else { setTimeout(() => mascot.play("greet", 3), 500); void audio.say(["hello"]); }
  };
  const choose = (id: CharacterId) => {
    audio.character = id;
    update(() => ({ character: id }));
    audio.preload(`${id}/common`);
    void audio.say(["picked", "menu1"]);
    go("menu");
    setScreen({ at: "menu" });
    setTimeout(() => mascot.play("happy", 2.6), 350);
  };

  const bg = !started ? "menu" : where ?? "menu";
  const theme = where ? THEME[where] : null;
  const vars = theme ? ({ "--main": theme.main, "--dark": theme.dark, "--card": theme.card } as React.CSSProperties) : undefined;

  return (
    <div className="app" style={vars} data-screen={started ? screen.at : "splash"}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img key={bg} src={asset(`bg/${bg}.webp`)} alt="" className="backdrop" draggable={false} />
      {!started && <Splash ready={ready} onStart={start} part={offline} />}
      {started && screen.at === "friends" && <Friends onChoose={choose} />}
      {started && screen.at !== "friends" && p.character && (
        <>
          <header className="topbar">
            {screen.at === "menu" ? (
              <span className="cluster">
                <RoundButton aria-label={p.music ? "Выключить музыку" : "Включить музыку"} aria-pressed={p.music} onClick={() => { update((s) => ({ music: !s.music })); audio.syncMusic(); }}><Icon.Music off={!p.music} /></RoundButton>
                <RoundButton aria-label={p.effects ? "Выключить звуки" : "Включить звуки"} aria-pressed={p.effects} onClick={() => update((s) => ({ effects: !s.effects }))}><Icon.Sound off={!p.effects} /></RoundButton>
              </span>
            ) : (
              <RoundButton tone="white" aria-label={screen.at === "game" ? "К играм" : "Домой"} onClick={() => { audio.stop(); go(screen.at === "game" ? screen.category : "menu"); }}>{screen.at === "game" ? <Icon.Back /> : <Icon.Home />}</RoundButton>
            )}
            {screen.at === "menu" && <OfflineBadge part={offline} />}
          </header>
          <main className="content">
            <Safe key={location.hash}>
            {screen.at === "menu" && <Menu />}
            {screen.at === "category" && <Category key={screen.category} id={screen.category} />}
            {screen.at === "game" && <GameScreen key={`${screen.category}-${screen.game}`} category={screen.category} game={screen.game} setRepeat={setRepeat} go={go} />}
            </Safe>
          </main>
          <div className="friend">
            <button type="button" className="friend-tap" aria-label={`${MASCOT_NAME[p.character]}. Повторить`} onClick={() => { audio.unlock(); mascot.play(screen.at === "menu" ? "happy" : "greet", 2.2); void audio.say(screen.at === "menu" ? [pick(["tickle", "hello", "menu1"])] : repeat.current); }}>
              <Mascot id={p.character} />
            </button>
            {screen.at === "menu" && (
              <RoundButton className="swap" aria-label="Выбрать другого друга" onClick={() => { audio.stop(); go("friends"); void audio.say(["choose"]); }}>
                {FRIENDS.filter((f) => f !== p.character).map((f) => <Pic key={f} src={img(`${f}-idle`)} />)}
              </RoundButton>
            )}
          </div>
        </>
      )}
    </div>
  );
}

/** If one game ever fails, the child lands in the menu and not on an error page. */
class Safe extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(e: unknown) { console.error(e); go("menu"); }
  render() { return this.state.failed ? null : this.props.children; }
}

function Splash({ ready, onStart, part }: { ready: boolean; onStart: () => void; part: number | null }) {
  return (
    <div className="splash">
      <h1 className="logo" aria-label="Саидош">{[..."Саидош"].map((l, i) => <span key={i} style={{ "--i": i, "--l": ["#ff5a5f", "#ffa51f", "#5ccb55", "#1fbfc2", "#36a0ff", "#a45cf0"][i] } as React.CSSProperties}>{l}</span>)}</h1>
      <div className="trio">{(["lola", "saidosh", "robik"] as const).map((f) => <Pic key={f} src={img(`${f}-${f === "saidosh" ? "happy" : "greet"}`)} label={MASCOT_NAME[f]} />)}</div>
      {ready ? <button type="button" className="play" aria-label="Играть" onClick={onStart}><Icon.Next /></button> : <span className="loading" role="status" aria-label="Загрузка"><i /><i /><i /></span>}
      <OfflineBadge part={part} />
    </div>
  );
}

function Friends({ onChoose }: { onChoose: (id: CharacterId) => void }) {
  const [picked, setPicked] = useState<CharacterId | null>(null);
  const meet = (id: CharacterId) => {
    if (picked === id) return onChoose(id);
    setPicked(id);
    audio.character = id;
    audio.fx("sparkle");
    void audio.say(["hello"]);
  };
  return (
    <div className="friends">
      <div className="friends-row">
        {FRIENDS.map((f) => (
          <button key={f} type="button" className={`friend-card ${f} ${picked === f ? "on" : ""}`} aria-label={MASCOT_NAME[f]} aria-pressed={picked === f} onClick={() => meet(f)}>
            <Mascot id={f} listen={false} mood={picked === f ? "greet" : "idle"} talking={picked === f} />
            <span className="name">{MASCOT_NAME[f]}</span>
          </button>
        ))}
      </div>
      <button type="button" className="play small" aria-label="Играть вместе" disabled={!picked} onClick={() => picked && onChoose(picked)}><Icon.Next /></button>
    </div>
  );
}

function Menu() {
  const fit = useFit(CATEGORY_IDS.length, { gap: 20, max: 250, stretch: 1.22 });
  return (
    <nav className="tiles" ref={fit.ref} aria-label="Во что поиграем?">
      <div style={fit.grid}>
        {CATEGORY_IDS.map((c, i) => (
          <button key={c} type="button" className="tile drop-in" data-category={c} style={{ "--main": THEME[c].main, "--dark": THEME[c].dark, animationDelay: `${i * 45}ms` } as React.CSSProperties} onClick={() => { audio.fx("pop"); mascot.play("encourage", 1.4); void audio.say([`cat.${c}`]); go(c); }}>
            <Pic src={img(`menu-${c}`)} />
            <span className="label">{THEME[c].label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}

function Category({ id }: { id: CategoryId }) {
  const games = GAMES[id], p = useProgress(), fit = useFit(games.length, { gap: 20, max: 230, stretch: 1.12 });
  return (
    <nav className="tiles" ref={fit.ref} aria-label={THEME[id].label}>
      <div style={fit.grid}>
        {games.map((g, i) => (
          <button key={g} type="button" className="tile game drop-in" data-game={g} aria-label={GAME_LABEL[g]} style={{ animationDelay: `${i * 45}ms` }} onClick={() => { audio.fx("pop"); go(`${id}-${g}`); }}>
            <GameIcon game={g} category={id} at={i} />
            {!!p.games[`${id}.${g}`] && <Pic src={img("ui-star")} className="played" label="Уже играли" />}
          </button>
        ))}
      </div>
    </nav>
  );
}
