"use client";
import type { CharacterId } from "@/characters/models";
import { asset, CATEGORY_IDS } from "./content";
import { progress } from "./store";

/**
 * All sound is pre-recorded. Clips of one topic are stored back to back in a single MP3 "pack";
 * a JSON index holds the byte range of each clip, so a pack is one request and one cache entry.
 */
type Index = Record<string, Record<string, [start: number, end: number]>>;
type Pack = { bytes: ArrayBuffer; clips: Record<string, [number, number]> };

const PREFIX = new RegExp(`^(${CATEGORY_IDS.join("|")})/`);
/** Changes with every new recording, so an updated app never plays an old sound from storage. */
const V = process.env.NEXT_PUBLIC_SOUND_VERSION ? `?v=${process.env.NEXT_PUBLIC_SOUND_VERSION}` : "";
const LEAD = 0.035; // silence that MP3 encoders put in front

class AudioEngine {
  private ctx?: AudioContext;
  private voiceGain!: GainNode;
  private fxGain!: GainNode;
  private musicGain!: GainNode;
  private analyser!: AnalyserNode;
  private wave = new Uint8Array(new ArrayBuffer(256));
  private index?: Promise<Index>;
  private packs = new Map<string, Promise<Pack>>();
  private decoded = new Map<string, AudioBuffer>();
  private token = 0;
  private playing?: AudioBufferSourceNode;
  private release?: () => void;
  private music?: { name: string; node: AudioBufferSourceNode };
  private wantMusic = "";
  character: CharacterId = "saidosh";
  speaking = false;

  /** Must run inside a tap: phones keep sound locked until then. */
  unlock() {
    if (this.ctx) return void this.ctx.resume();
    const nav = navigator as Navigator & { audioSession?: { type: string } };
    try { if (nav.audioSession) nav.audioSession.type = "playback"; } catch { /* older Safari */ }
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const c = (this.ctx = new Ctx());
    const gain = (v: number) => { const g = c.createGain(); g.gain.value = v; g.connect(c.destination); return g; };
    this.voiceGain = gain(1);
    this.fxGain = gain(0.7);
    this.musicGain = gain(0);
    this.analyser = c.createAnalyser();
    this.analyser.fftSize = 256;
    this.voiceGain.connect(this.analyser);
    const s = c.createBufferSource();
    s.buffer = c.createBuffer(1, 1, 22050);
    s.connect(c.destination);
    s.start();
    void c.resume();
    document.addEventListener("visibilitychange", () => void (document.hidden ? c.suspend() : c.resume()));
    addEventListener("pointerdown", () => c.state !== "running" && !document.hidden && void c.resume());
    if (this.wantMusic) void this.playMusic(this.wantMusic);
  }

  /** 0..1 loudness of the voice, for the mascot's lips. */
  level() {
    if (!this.ctx || !this.speaking) return 0;
    this.analyser.getByteTimeDomainData(this.wave);
    let sum = 0;
    for (const v of this.wave) sum += ((v - 128) / 128) ** 2;
    return Math.min(1, Math.sqrt(sum / this.wave.length) * 5.5);
  }

  private pack(name: string) {
    let p = this.packs.get(name);
    if (!p) {
      this.index ??= fetch(asset(`voice/index.json${V}`)).then((r) => r.json() as Promise<Index>);
      p = Promise.all([this.index, fetch(asset(`voice/${name}.mp3${V}`)).then((r) => { if (!r.ok) throw new Error(name); return r.arrayBuffer(); })]).then(([ix, bytes]) => ({ bytes, clips: ix[name] }));
      p.catch(() => this.packs.delete(name));
      this.packs.set(name, p);
    }
    return p;
  }
  preload(name: string) { this.pack(name).catch(() => undefined); }
  voicePack(topic: string) { return `${this.character}/${topic}`; }

  private async buffer(pack: string, clip: string) {
    const key = `${pack}:${clip}`, hit = this.decoded.get(key);
    if (hit) return hit;
    const p = await this.pack(pack), r = p.clips[clip];
    if (!r) throw new Error(`no clip ${key}`);
    const b = await this.ctx!.decodeAudioData(p.bytes.slice(r[0], r[1]));
    this.decoded.set(key, b);
    if (this.decoded.size > 90) this.decoded.delete(this.decoded.keys().next().value!);
    return b;
  }

  stop() {
    this.token++;
    try { this.playing?.stop(); } catch { /* already ended */ }
    this.release?.();
    this.playing = undefined;
    this.speaking = false;
    this.duck();
  }

  /**
   * Says clips one after another. A new call always replaces the old one, so voices never overlap.
   * Clip names: "fruits/apple.n" (object), "praise1" (common phrase), "fx:dog" (effect in the voice line).
   * Resolves true when everything was said, false when interrupted.
   */
  async say(clips: string[]): Promise<boolean> {
    this.stop();
    const my = this.token;
    if (!this.ctx) { await wait(clips.length * 900); return my === this.token; }
    for (const c of clips) {
      const fx = c.startsWith("fx:"), topic = PREFIX.exec(c)?.[1];
      try {
        const b = await this.buffer(fx ? "sfx" : this.voicePack(topic ?? "common"), fx ? c.slice(3) : topic ? c.slice(topic.length + 1) : c);
        if (my !== this.token) return false;
        await this.run(b, !fx, my);
      } catch (e) {
        console.warn("audio", c, e);
        await wait(500);
      }
      if (my !== this.token) return false;
    }
    this.speaking = false;
    this.duck();
    return true;
  }

  private run(b: AudioBuffer, speech: boolean, my: number) {
    return new Promise<void>((done) => {
      const s = this.ctx!.createBufferSource();
      s.buffer = b;
      s.connect(this.voiceGain);
      this.playing = s;
      this.speaking = speech;
      this.duck(true);
      const guard = setTimeout(finish, b.duration * 1000 + 700);
      function finish() { clearTimeout(guard); done(); }
      this.release = finish;
      s.onended = () => { if (my === this.token) this.speaking = false; finish(); };
      s.start(0, LEAD);
    });
  }

  /** Short interface sounds; silent when effects are switched off. */
  fx(name: string, volume = 1) {
    if (!this.ctx || !progress().effects) return;
    void this.buffer("sfx", name).then((b) => {
      const s = this.ctx!.createBufferSource(), g = this.ctx!.createGain();
      s.buffer = b;
      g.gain.value = volume;
      s.connect(g).connect(this.fxGain);
      s.start(0, LEAD);
    }).catch(() => undefined);
  }

  private duck(on = false) {
    if (!this.ctx) return;
    const v = !progress().music ? 0 : on ? 0.13 : 0.4;
    this.musicGain.gain.setTargetAtTime(v, this.ctx.currentTime, on ? 0.08 : 0.5);
  }
  syncMusic() { this.duck(this.speaking); }

  async playMusic(name: string) {
    this.wantMusic = name;
    if (!this.ctx || this.music?.name === name) return;
    try {
      const b = await this.buffer(name, name);
      if (this.wantMusic !== name || this.music?.name === name) return;
      this.music?.node.stop();
      const s = this.ctx.createBufferSource();
      s.buffer = b;
      s.loop = true;
      s.loopStart = LEAD + 0.015;
      s.loopEnd = b.duration - 0.03;
      s.connect(this.musicGain);
      s.start();
      this.music = { name, node: s };
      this.duck(this.speaking);
    } catch { /* music is optional */ }
  }
}

export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
export const audio = new AudioEngine();
