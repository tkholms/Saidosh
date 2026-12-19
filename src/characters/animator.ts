import type { Rig } from "./models";

export type Mood = "idle" | "greet" | "happy" | "think" | "encourage";

interface Pose {
  y: number; squash: number; lean: number; turn: number;
  hx: number; hy: number; hz: number;
  al: number; ar: number; alx: number; arx: number;
  lx: number; ly: number; kick: number;
}
const REST: Pose = { y: 0, squash: 0, lean: 0, turn: 0, hx: 0, hy: 0, hz: 0, al: 0, ar: 0, alx: 0, arx: 0, lx: 0, ly: 0, kick: 0 };

function target(mood: Mood, t: number, m: number): Pose {
  const p = { ...REST };
  const s = Math.sin;
  p.squash = s(t * 2.2) * 0.014;
  p.hz = s(t * 1.1) * 0.05;
  p.hy = s(t * 0.6) * 0.12;
  p.al = p.ar = 0.1 + s(t * 2.2) * 0.05;
  p.lx = s(t * 0.6) * 0.3;
  switch (mood) {
    case "greet":
      p.ar = 1.9 + s(m * 9) * 0.35;
      p.arx = 0.4;
      p.hz = -0.14 + s(m * 4.5) * 0.06;
      p.y = Math.abs(s(m * 4.5)) * 0.07;
      p.hy = 0;
      break;
    case "happy": {
      const j = Math.abs(s(m * 5.2));
      p.y = j * 0.2;
      p.squash = (j - 0.5) * 0.12;
      p.al = p.ar = 1.85 + s(m * 10.4) * 0.28;
      p.alx = p.arx = 0.45;
      p.hx = -0.1;
      p.kick = j * 0.4;
      p.turn = s(m * 2.6) * 0.28;
      break;
    }
    case "think":
      p.ar = -0.5;
      p.arx = -2.1;
      p.hz = 0.2;
      p.hx = -0.08;
      p.hy = 0.2 + s(t) * 0.05;
      p.lx = 0.8;
      p.ly = 0.8;
      break;
    case "encourage":
      p.hx = 0.1 + s(m * 7) * 0.12;
      p.lean = 0.1;
      p.al = p.ar = 0.75 + s(m * 7) * 0.22;
      p.alx = p.arx = -0.9;
      p.hy = 0;
      p.ly = -0.2;
      break;
  }
  return p;
}

/** Blends between moods, blinks, looks around and moves the lips with the voice level. */
export class Animator {
  mood: Mood = "idle";
  /** 0..1 loudness of the mascot's voice right now. */
  speech = 0;
  private cur: Pose = { ...REST };
  private t = 0;
  private since = 0;
  private until = 0;
  private blink = 2;
  private open = 0;
  private energy = 0;

  constructor(private rig: Rig) {}

  play(mood: Mood, seconds = 2.2) {
    this.mood = mood;
    this.since = this.t;
    this.until = mood === "idle" ? 0 : this.t + seconds;
  }

  update(dt: number, calm = false) {
    this.t += dt;
    if (this.until && this.t > this.until) {
      this.mood = "idle";
      this.until = 0;
    }
    const r = this.rig, c = this.cur, g = target(this.mood, this.t, this.t - this.since);
    if (calm) { g.y *= 0.2; g.turn = 0; g.kick = 0; }
    const k = 1 - Math.exp(-dt * 11);
    (Object.keys(c) as (keyof Pose)[]).forEach((i) => (c[i] += (g[i] - c[i]) * k));
    const lively = this.mood === "happy" ? 1 : this.mood === "greet" ? 0.5 : 0;
    this.energy += (lively - this.energy) * k;

    r.root.position.y = c.y;
    r.root.rotation.y = c.turn;
    r.body.scale.set(1 - c.squash * 0.6, 1 + c.squash, 1 - c.squash * 0.6);
    r.body.rotation.x = c.lean;
    const nod = this.open * 0.06;
    r.head.rotation.set(c.hx - nod, c.hy, c.hz);
    const rest = (i: 0 | 1) => (r.arms[i].userData.rest as number | undefined) ?? 0.22;
    r.arms[0].rotation.set(c.alx, 0, -(rest(0) + c.al));
    r.arms[1].rotation.set(c.arx, 0, rest(1) + c.ar);
    r.legs[0].rotation.x = c.kick;
    r.legs[1].rotation.x = -c.kick * 0.6;

    this.blink -= dt;
    if (this.blink < -0.14) this.blink = 1.8 + Math.random() * 3;
    const shut = this.blink < 0 ? Math.abs(this.blink + 0.07) / 0.07 : 1;
    const happy = this.energy > 0.45 && this.mood === "happy";
    r.openEyes.forEach((e) => { e.visible = !happy; e.scale.y = Math.max(0.08, shut); });
    r.happyEyes.forEach((e) => (e.visible = happy));
    r.pupils.forEach((p) => p.position.set(c.lx * 0.028, c.ly * 0.032, 0));

    const want = Math.max(this.speech, happy && this.speech < 0.05 ? 0.75 : 0);
    this.open += (want - this.open) * (1 - Math.exp(-dt * 24));
    const talking = this.open > 0.09;
    r.mouth.visible = talking;
    r.smile.visible = !talking;
    r.mouth.scale.set(0.8 + this.open * 0.35, 0.25 + this.open * 0.85, 1);
    r.extra?.(this.t, this.energy);
  }
}
