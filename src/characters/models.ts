import * as THREE from "three";
import { arc, ball, capsule, clay, mesh, patch, tube, type V3 } from "./kit";

/** Everything the animator needs to move a mascot, whatever it looks like. */
export interface Rig {
  root: THREE.Group;
  body: THREE.Group;
  head: THREE.Group;
  arms: [THREE.Group, THREE.Group];
  legs: [THREE.Group, THREE.Group];
  openEyes: THREE.Group[];
  happyEyes: THREE.Object3D[];
  pupils: THREE.Object3D[];
  mouth: THREE.Object3D;
  smile: THREE.Object3D;
  /** Character-specific secondary motion. */
  extra?: (t: number, energy: number) => void;
}

export type CharacterId = "saidosh" | "lola" | "robik";

const group = (p: V3 = [0, 0, 0]) => {
  const g = new THREE.Group();
  g.position.set(...p);
  return g;
};
const basic = (c: string) => new THREE.MeshBasicMaterial({ color: c });

function eye(x: number, y: number, z: number, size: number, iris: string, parent: THREE.Group) {
  const open = group([x, y, z]);
  open.rotation.y = x * 0.55;
  const dark = clay("#221a2e", { roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, sheen: 0 });
  const pupil = group();
  open.add(ball(clay("#ffffff", { roughness: 0.2, sheen: 0 }), [0, 0, -0.02], [size * 1.12, size * 1.25, size * 0.45]));
  pupil.add(ball(clay(iris, { roughness: 0.2, sheen: 0 }), [0, 0, size * 0.14], [size * 0.92, size * 1.05, size * 0.4]));
  pupil.add(ball(dark, [0, 0, size * 0.22], [size * 0.68, size * 0.8, size * 0.38]));
  pupil.add(ball(basic("#ffffff"), [-size * 0.26, size * 0.36, size * 0.54], size * 0.23));
  pupil.add(ball(basic("#ffffff"), [size * 0.26, -size * 0.28, size * 0.54], size * 0.11));
  open.add(pupil);
  const happy = arc(clay("#2b2136", { sheen: 0 }), size * 0.95, size * 0.2, Math.PI * 0.85, false);
  happy.position.set(x, y - size * 0.3, z + size * 0.2);
  happy.rotation.y = x * 0.55;
  happy.visible = false;
  parent.add(open, happy);
  return { open, happy, pupil };
}

function mouthParts(y: number, z: number, w: number, parent: THREE.Group) {
  const smile = arc(clay("#5a2a3c", { sheen: 0 }), w, w * 0.14, Math.PI * 0.72, true);
  smile.position.set(0, y + w * 0.75, z);
  const mouth = group([0, y, z - 0.02]);
  mouth.add(ball(clay("#7a1f3a", { roughness: 0.6, sheen: 0 }), [0, 0, 0], [w * 1.05, w * 0.95, 0.05]));
  mouth.add(ball(clay("#ff7f96", { sheen: 0 }), [0, -w * 0.45, 0.03], [w * 0.62, w * 0.36, 0.035]));
  parent.add(smile, mouth);
  return { smile, mouth };
}

/* ---------- Барсик: снежный барс (id "saidosh" is kept so saved progress still works) ---------- */
function saidosh(): Rig {
  const fur = clay("#c3cfe6"), cream = clay("#fbfcff"), spot = clay("#5b678c"), pink = clay("#ff9fb0"), paw = clay("#f4f7fd");
  const orange = clay("#ff8a1f", { roughness: 0.6 });
  const root = group(), body = group([0, 0.42, 0]), head = group([0, 1.12, 0.06]);
  root.add(body);
  body.add(ball(fur, [0, 0.42, 0], [0.56, 0.62, 0.5]), ball(cream, [0, 0.38, 0.14], [0.41, 0.48, 0.42]));
  for (const [t, p, s] of [[1.25, 0.35, 0.09], [1.7, -0.15, 0.1], [2.3, 0.3, 0.1], [-1.25, 0.35, 0.09], [-1.7, -0.15, 0.1], [-2.3, 0.3, 0.1], [3.1, 0, 0.12]] as const) {
    const q = patch(spot, [0.56, 0.62, 0.5], t, p, [s, s * 0.75], 0.4);
    q.position.y += 0.42;
    body.add(q);
  }
  // scarf
  const ring = mesh(new THREE.TorusGeometry(0.4, 0.12, 16, 40), orange, [0, 0.93, 0.02], [1, 1, 0.85], [Math.PI / 2, 0, 0]);
  const knot = group([0.26, 0.84, 0.36]);
  knot.add(ball(orange, [0, 0, 0.04], 0.12), capsule(orange, 0.085, 0.24, [0.05, -0.2, 0.06], [0.1, 0, 0.25]), ball(clay("#ffd23e"), [0.085, -0.37, 0.07], [0.095, 0.05, 0.08]));
  body.add(ring, knot, head);

  const R: V3 = [0.82, 0.7, 0.68];
  head.add(ball(fur, [0, 0.5, 0], R));
  for (const s of [-1, 1]) {
    const ear = group([s * 0.56, 1.05, 0]);
    ear.rotation.z = -s * 0.35;
    ear.add(ball(fur, [0, 0, 0], [0.24, 0.25, 0.14]), ball(pink, [0, -0.01, 0.07], [0.15, 0.16, 0.09]), ball(spot, [0, 0.12, -0.06], [0.2, 0.16, 0.1]));
    head.add(ear);
    head.add(ball(cream, [s * 0.15, 0.3, 0.58], [0.2, 0.16, 0.16]));
    const cheek = patch(clay("#ffb3bd", { transparent: true, opacity: 0.85 }), R, s * 0.85, -0.22, [0.13, 0.085]);
    cheek.position.y += 0.5;
    head.add(cheek);
  }
  for (const [t, p, w, h] of [[0, 0.82, 0.06, 0.12], [0.36, 0.78, 0.055, 0.1], [-0.36, 0.78, 0.055, 0.1], [1.12, 0.12, 0.075, 0.05], [-1.12, 0.12, 0.075, 0.05], [1.1, 0.42, 0.07, 0.05], [-1.1, 0.42, 0.07, 0.05], [1.45, 0.3, 0.1, 0.07], [-1.45, 0.3, 0.1, 0.07], [1.6, -0.1, 0.1, 0.07], [-1.6, -0.1, 0.1, 0.07], [2.2, 0.4, 0.12, 0.1], [-2.2, 0.4, 0.12, 0.1], [2.9, 0.1, 0.13, 0.1], [-2.8, 0.6, 0.12, 0.1]] as const) {
    const q = patch(spot, R, t, p, [w, h]);
    q.position.y += 0.5;
    head.add(q);
  }
  head.add(ball(cream, [0, 0.2, 0.36], [0.44, 0.26, 0.31]));
  head.add(ball(clay("#ff7d95", { roughness: 0.25, clearcoat: 0.8 }), [0, 0.41, 0.73], [0.095, 0.065, 0.06]));
  const l = eye(-0.3, 0.6, 0.585, 0.155, "#35a3d8", head), r = eye(0.3, 0.6, 0.585, 0.155, "#35a3d8", head);
  const m = mouthParts(0.2, 0.69, 0.1, head);

  const arm = (s: number) => {
    const g = group([s * 0.46, 0.72, 0.08]);
    g.add(capsule(fur, 0.135, 0.3, [0, -0.2, 0]), ball(paw, [0, -0.42, 0.02], [0.165, 0.15, 0.17]));
    const q = ball(spot, [s * 0.1, -0.16, 0.05], [0.05, 0.08, 0.07]);
    g.add(q);
    body.add(g);
    return g;
  };
  const leg = (s: number) => {
    const g = group([s * 0.27, 0.42, 0.06]);
    g.add(capsule(fur, 0.18, 0.12, [0, -0.16, 0]), ball(paw, [0, -0.31, 0.1], [0.2, 0.12, 0.27]));
    for (const k of [-1, 0, 1]) g.add(ball(pink, [k * 0.085, -0.3, 0.345], [0.032, 0.04, 0.02]));
    root.add(g);
    return g;
  };
  const tail = group([0.2, 0.1, -0.36]);
  const pts: V3[] = [[0, 0, 0], [0.4, 0, -0.16], [0.72, 0.2, -0.1], [0.82, 0.58, 0], [0.7, 0.9, 0.06]];
  tail.add(tube(pts, 0.13, fur), ball(spot, pts[4], 0.15));
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  for (const u of [0.35, 0.55, 0.75]) {
    const q = mesh(new THREE.TorusGeometry(0.115, 0.035, 10, 24), spot);
    q.position.copy(curve.getPoint(u));
    q.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), curve.getTangent(u));
    tail.add(q);
  }
  body.add(tail);
  return {
    root, body, head, arms: [arm(-1), arm(1)], legs: [leg(-1), leg(1)],
    openEyes: [l.open, r.open], happyEyes: [l.happy, r.happy], pupils: [l.pupil, r.pupil], ...m,
    extra: (t, e) => {
      tail.rotation.y = Math.sin(t * (2 + e * 5)) * (0.18 + e * 0.15);
      tail.rotation.z = Math.sin(t * 1.4) * 0.08;
      knot.rotation.z = Math.sin(t * 2.3) * (0.06 + e * 0.15);
    },
  };
}

/* ---------- Лола: волшебный цветочек ---------- */
function lola(): Rig {
  const skin = clay("#ffd9b8"), coral = clay("#ff6f7d"), coral2 = clay("#ff97a0"), leaf = clay("#5cc552"), leaf2 = clay("#8bdc6a"), yellow = clay("#ffd23e");
  const root = group(), body = group([0, 0.42, 0]), head = group([0, 1.0, 0.04]);
  root.add(body);
  // leafy dress: a soft bell with a scalloped hem
  const pts = [[0.0, 0.95], [0.16, 0.93], [0.25, 0.78], [0.34, 0.5], [0.5, 0.2], [0.6, 0.02], [0.56, -0.06], [0, -0.04]].map(([x, y]) => new THREE.Vector2(x, y));
  body.add(new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(pts).getPoints(40).map((p) => new THREE.Vector2(Math.max(0, p.x), p.y)), 48), clay("#5cc552", { side: THREE.DoubleSide })));
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    body.add(ball(i % 2 ? leaf : leaf2, [Math.sin(a) * 0.5, 0.07, Math.cos(a) * 0.5], [0.2, 0.26, 0.1], [-0.35, a, 0]).rotateX(0));
  }
  body.add(ball(yellow, [0, 0.66, 0.31], 0.06), ball(yellow, [0, 0.46, 0.39], 0.06));
  const wings: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    const w = group([s * 0.14, 0.72, -0.24]);
    const glass = clay("#bff0ff", { transparent: true, opacity: 0.78, roughness: 0.15, clearcoat: 1 });
    w.add(ball(glass, [s * 0.42, 0.24, 0], [0.42, 0.24, 0.03], [0, 0, s * 0.6]), ball(glass, [s * 0.32, -0.12, 0], [0.3, 0.17, 0.03], [0, 0, -s * 0.35]));
    wings.push(w);
    body.add(w);
  }
  body.add(head);
  // tulip bonnet
  const petals: THREE.Object3D[] = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const p = group([0, 0.5, -0.1]);
    p.rotation.z = a;
    p.add(ball(i % 2 ? coral : coral2, [0, 0.68, i % 2 ? -0.04 : 0.02], [0.33, 0.43, 0.13], [0.28, 0, 0]));
    head.add(p);
    petals.push(p);
  }
  const R: V3 = [0.71, 0.65, 0.6];
  head.add(ball(skin, [0, 0.5, 0.06], R));
  // fringe made of petals
  for (const [x, rz, w] of [[-0.3, 0.75, 0.24], [0.02, 0.15, 0.22], [0.31, -0.7, 0.24]] as const) head.add(ball(coral, [x, 0.98 - Math.abs(x) * 0.25, 0.42], [w, 0.2, 0.16], [-0.5, x * 0.6, rz]));
  // sprout
  const sprout = group([0, 1.08, 0.1]);
  sprout.add(tube([[0, 0, 0], [0.02, 0.18, 0], [0.06, 0.34, 0]], 0.035, leaf), ball(leaf2, [-0.1, 0.4, 0], [0.17, 0.085, 0.04], [0, 0, -0.5]), ball(leaf, [0.24, 0.42, 0], [0.18, 0.09, 0.04], [0, 0, 0.5]));
  head.add(sprout);
  for (const s of [-1, 1]) {
    const c = patch(clay("#ff9aa0", { transparent: true, opacity: 0.85 }), R, s * 0.72, -0.28, [0.115, 0.08]);
    c.position.y += 0.5;
    c.position.z += 0.06;
    head.add(c);
    // lashes
    head.add(tube([[s * 0.38, 0.62, 0.56], [s * 0.45, 0.67, 0.54], [s * 0.49, 0.74, 0.5]], 0.018, clay("#3a2436")));
  }
  head.add(ball(clay("#ffb894"), [0, 0.4, 0.665], [0.055, 0.042, 0.04]));
  const l = eye(-0.25, 0.54, 0.575, 0.145, "#3fae5a", head), r = eye(0.25, 0.54, 0.575, 0.145, "#3fae5a", head);
  const m = mouthParts(0.24, 0.625, 0.085, head);
  const arm = (s: number) => {
    const g = group([s * 0.24, 0.74, 0.06]);
    g.add(capsule(skin, 0.075, 0.34, [0, -0.22, 0]), ball(skin, [0, -0.45, 0], 0.105), ball(leaf2, [0, -0.04, 0], [0.13, 0.15, 0.13]));
    g.userData.rest = 0.45;
    body.add(g);
    return g;
  };
  const leg = (s: number) => {
    const g = group([s * 0.18, 0.42, 0.02]);
    g.add(capsule(skin, 0.08, 0.2, [0, -0.16, 0]), ball(coral, [0, -0.32, 0.07], [0.135, 0.1, 0.2]));
    root.add(g);
    return g;
  };
  return {
    root, body, head, arms: [arm(-1), arm(1)], legs: [leg(-1), leg(1)],
    openEyes: [l.open, r.open], happyEyes: [l.happy, r.happy], pupils: [l.pupil, r.pupil], ...m,
    extra: (t, e) => {
      wings[0].rotation.y = Math.sin(t * (5 + e * 12)) * 0.4 - 0.2;
      wings[1].rotation.y = -wings[0].rotation.y;
      petals.forEach((p, i) => p.scale.setScalar(1 + Math.sin(t * 2 + i) * 0.02 + e * 0.05));
      sprout.rotation.z = Math.sin(t * 2.6) * (0.1 + e * 0.2);
    },
  };
}

/* ---------- Робик: добрый робот ---------- */
function robik(): Rig {
  const teal = clay("#22c1c3", { roughness: 0.3, clearcoat: 0.8 }), white = clay("#f7fbff", { roughness: 0.3, clearcoat: 0.8 }), yellow = clay("#ffc928", { roughness: 0.3, clearcoat: 0.8 }), grey = clay("#8fa3b8", { roughness: 0.3, metalness: 0.4 });
  const glass = clay("#1d2350", { roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.04, sheen: 0 });
  const glow = new THREE.MeshBasicMaterial({ color: "#7ff6ff" });
  const root = group(), body = group([0, 0.42, 0]), head = group([0, 1.0, 0]);
  root.add(body);
  body.add(ball(white, [0, 0.42, 0], [0.54, 0.54, 0.48]), mesh(new THREE.TorusGeometry(0.515, 0.055, 14, 48), teal, [0, 0.32, 0], [1, 0.9, 1], [Math.PI / 2, 0, 0]));
  const heart = group([0, 0.58, 0.47]);
  heart.rotation.x = -0.28;
  const red = new THREE.MeshBasicMaterial({ color: "#ff5a78" });
  heart.add(ball(teal, [0, 0, -0.045], [0.2, 0.2, 0.05]), ball(red, [-0.05, 0.03, 0], [0.07, 0.07, 0.035]), ball(red, [0.05, 0.03, 0], [0.07, 0.07, 0.035]), mesh(new THREE.SphereGeometry(1, 20, 12), red, [0, -0.02, 0], [0.075, 0.075, 0.035], [0, 0, Math.PI / 4]));
  body.add(heart, mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.14, 28), grey, [0, 0.97, 0]), head);
  // rounded head: superellipsoid
  const g = new THREE.SphereGeometry(1, 56, 40), pos = g.attributes.position;
  const sq = (v: number) => Math.sign(v) * Math.pow(Math.abs(v), 0.62);
  for (let i = 0; i < pos.count; i++) pos.setXYZ(i, sq(pos.getX(i)), sq(pos.getY(i)), sq(pos.getZ(i)));
  g.computeVertexNormals();
  head.add(mesh(g, teal, [0, 0.52, 0], [0.74, 0.52, 0.5]), mesh(g, white, [0, 0.52, 0.1], [0.65, 0.44, 0.45]), mesh(g, glass, [0, 0.52, 0.17], [0.575, 0.365, 0.41]));
  for (const s of [-1, 1]) head.add(mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.14, 32), yellow, [s * 0.76, 0.52, 0], 1, [0, 0, Math.PI / 2]), ball(white, [s * 0.83, 0.52, 0], [0.05, 0.11, 0.11]));
  const antenna = group([0, 1.0, 0]);
  const bulb = new THREE.MeshPhysicalMaterial({ color: "#ffc928", emissive: "#ff9d00", emissiveIntensity: 0.4, roughness: 0.2, clearcoat: 1 });
  antenna.add(tube([[0, 0, 0], [0.03, 0.14, 0], [0, 0.28, 0]], 0.032, grey), ball(bulb, [0, 0.37, 0], 0.125));
  head.add(antenna);
  const mk = (x: number) => {
    const open = group([x, 0.58, 0.585]);
    const pupil = group();
    pupil.add(ball(glow, [0, 0, 0], [0.105, 0.14, 0.02]), ball(basic("#ffffff"), [-0.03, 0.05, 0.02], [0.032, 0.04, 0.01]));
    open.add(pupil);
    const happy = arc(glow, 0.115, 0.032, Math.PI * 0.9, false);
    happy.position.set(x, 0.54, 0.59);
    happy.visible = false;
    const blush = ball(new THREE.MeshBasicMaterial({ color: "#ff7fa8", transparent: true, opacity: 0.75 }), [x * 1.5, 0.4, 0.56], [0.065, 0.035, 0.01]);
    head.add(open, happy, blush);
    return { open, happy, pupil };
  };
  const l = mk(-0.25), r = mk(0.25);
  const smile = arc(glow, 0.1, 0.022, Math.PI * 0.75, true);
  smile.position.set(0, 0.43, 0.59);
  const mouth = group([0, 0.36, 0.585]);
  mouth.add(ball(glow, [0, 0, 0], [0.11, 0.1, 0.02]));
  head.add(smile, mouth);
  const arm = (s: number) => {
    const a = group([s * 0.56, 0.66, 0.02]);
    a.add(ball(teal, [0, 0, 0], 0.135));
    for (let i = 0; i < 3; i++) a.add(mesh(new THREE.TorusGeometry(0.075, 0.036, 10, 22), grey, [0, -0.13 - i * 0.07, 0], 1, [Math.PI / 2, 0, 0]));
    a.add(ball(yellow, [0, -0.42, 0], [0.15, 0.14, 0.15]), ball(yellow, [-0.07, -0.54, 0.02], [0.055, 0.09, 0.06]), ball(yellow, [0.07, -0.54, 0.02], [0.055, 0.09, 0.06]));
    a.userData.rest = 0.25;
    body.add(a);
    return a;
  };
  const leg = (s: number) => {
    const a = group([s * 0.25, 0.42, 0]);
    a.add(mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.24, 20), grey, [0, -0.12, 0]), ball(teal, [0, -0.3, 0.06], [0.21, 0.14, 0.28]));
    root.add(a);
    return a;
  };
  return {
    root, body, head, arms: [arm(-1), arm(1)], legs: [leg(-1), leg(1)],
    openEyes: [l.open, r.open], happyEyes: [l.happy, r.happy], pupils: [l.pupil, r.pupil], mouth, smile,
    extra: (t, e) => {
      antenna.rotation.z = Math.sin(t * 3) * (0.08 + e * 0.25);
      bulb.emissiveIntensity = 0.5 + 0.4 * Math.sin(t * 4) + e * 0.6;
      const b = 1 + Math.max(0, Math.sin(t * 4)) * 0.1;
      heart.scale.setScalar(b);
    },
  };
}

/** Keeps all three friends the same height on screen. */
const scaled = (f: () => Rig, k: number) => () => {
  const r = f(), wrap = new THREE.Group();
  wrap.scale.setScalar(k);
  wrap.add(...r.root.children);
  r.root.add(wrap);
  return r;
};

export const BUILDERS: Record<CharacterId, () => Rig> = { saidosh, lola: scaled(lola, 0.96), robik: scaled(robik, 0.97) };
