import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { ball, capsule, clay, mesh, tube, type V3 } from "../../src/characters/kit";

/** 3D models for learning objects that have no ready-made illustration. */
const G = (...o: THREE.Object3D[]) => { const g = new THREE.Group(); g.add(...o); return g; };
const leafGreen = clay("#4fb648"), stem = clay("#7a5a35");
const leaf = (p: V3, r: V3, s = 0.3, m = leafGreen) => ball(m, p, [s, s * 0.45, s * 0.16], r);
const rnd = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

/** Sphere with a groove from pole to pole, like a plum or an apricot. */
function grooved(m: THREE.Material, s: V3, depth: number, at = 0.5, lobes = 0) {
  const g = new THREE.SphereGeometry(1, 96, 64), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const a = Math.atan2(v.x, v.z), r = Math.hypot(v.x, v.z);
    let k = 1;
    if (lobes) k = 1 - depth * Math.pow(Math.abs(Math.cos((a * lobes) / 2)), 6) * r;
    else k = 1 - depth * Math.exp(-Math.pow((a - at) / 0.13, 2)) * Math.pow(r, 0.4);
    const top = 1 - 0.16 * Math.exp(-Math.pow(r / 0.28, 2)) * (v.y > 0 ? 1 : 0.4);
    p.setXYZ(i, v.x * k, v.y * top, v.z * k);
  }
  g.computeVertexNormals();
  return mesh(g, m, [0, 0, 0], s);
}

function berry(color: string) {
  const m = clay(color, { roughness: 0.25, clearcoat: 0.8 }), g = G();
  for (let row = 0; row < 7; row++) {
    const v = row / 6, y = 0.62 - v * 1.35, r = 0.78 * Math.sin(Math.PI * (0.28 + v * 0.66)) ** 0.9, n = Math.max(1, Math.round(r * 13));
    for (let i = 0; i < n; i++) { const a = ((i + (row % 2) / 2) / n) * Math.PI * 2; g.add(ball(m, [Math.sin(a) * r * 0.86, y, Math.cos(a) * r * 0.86], 0.215)); }
  }
  g.add(ball(m, [0, 0, 0], [0.58, 0.75, 0.58]), ball(m, [0, -0.78, 0], 0.2));
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; g.add(ball(leafGreen, [Math.sin(a) * 0.36, 0.83, Math.cos(a) * 0.36], [0.13, 0.05, 0.34], [0.45, a, 0])); }
  g.add(tube([[0, 0.8, 0], [0.03, 1.05, 0], [0.12, 1.2, 0]], 0.06, leafGreen));
  g.rotation.z = -0.18;
  return g;
}

export const ITEMS: Record<string, () => THREE.Object3D> = {
  pomegranate: () => {
    const red = clay("#d92b3a", { roughness: 0.32, clearcoat: 0.7 }), g = G(grooved(red, [1, 0.94, 1], 0.05, 0, 6));
    for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283; g.add(mesh(new THREE.ConeGeometry(0.13, 0.42, 16), red, [Math.sin(a) * 0.2, 1.02, Math.cos(a) * 0.2], [1, 1, 0.5], [Math.cos(a) * 0.45, 0, -Math.sin(a) * 0.45])); }
    g.add(mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.2, 24), red, [0, 0.88, 0]));
    // open quarter with seeds
    const cut = G(ball(clay("#ffe9c9"), [0, 0, 0], [0.56, 0.56, 0.12])), seed = clay("#e0143c", { roughness: 0.08, clearcoat: 1 }), r = rnd(7);
    for (let ring = 0; ring < 4; ring++) for (let i = 0; i < (ring ? ring * 6 : 1); i++) { const a = (i / (ring * 6 || 1)) * 6.283 + ring; cut.add(ball(seed, [Math.sin(a) * ring * 0.145, Math.cos(a) * ring * 0.145, 0.1], [0.075, 0.095, 0.07], [0, 0, r() * 3])); }
    cut.position.set(0.28, -0.1, 0.9); cut.rotation.set(0.05, 0.3, 0); g.add(cut);
    return g;
  },
  apricot: () => G(grooved(clay("#ffa63d", { roughness: 0.62, clearcoat: 0.1 }), [1, 0.95, 1], 0.1), tube([[0, 0.78, 0], [0.04, 1, 0], [0.14, 1.12, 0]], 0.05, stem), leaf([0.5, 1.06, 0.05], [0.2, 0, 0.25], 0.42)),
  plum: () => G(grooved(clay("#6a2fa0", { roughness: 0.25, clearcoat: 0.9 }), [0.86, 1.02, 0.86], 0.09), tube([[0, 0.85, 0], [0.03, 1.08, 0], [0.12, 1.22, 0]], 0.05, stem), leaf([-0.4, 1.12, 0.05], [0.2, 0, -0.3], 0.42)),
  persimmon: () => {
    const g = G(grooved(clay("#ff7a1a", { roughness: 0.28, clearcoat: 0.8 }), [1.1, 0.84, 1.1], 0.05, 0, 4));
    for (let i = 0; i < 4; i++) { const a = (i / 4) * 6.283 + 0.6; g.add(ball(clay("#7fae45"), [Math.sin(a) * 0.34, 0.76, Math.cos(a) * 0.34], [0.26, 0.07, 0.36], [0.2, a, 0])); }
    g.add(mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.22, 16), stem, [0, 0.87, 0]));
    g.rotation.x = 0.35; return g;
  },
  fig: () => {
    const p = [[0, 1.15], [0.1, 1.1], [0.16, 0.85], [0.35, 0.5], [0.72, 0.05], [0.8, -0.35], [0.55, -0.72], [0, -0.82]].map(([x, y]) => new THREE.Vector2(x, y));
    const prof = new THREE.SplineCurve(p).getPoints(60).map((q) => new THREE.Vector2(Math.max(0, q.x), q.y));
    const whole = new THREE.Mesh(new THREE.LatheGeometry(prof, 64), clay("#5d2c6e", { roughness: 0.4, side: THREE.DoubleSide }));
    const s = new THREE.Shape(prof.map((q) => q.clone()).concat(prof.slice().reverse().map((q) => new THREE.Vector2(-q.x, q.y))));
    const ex = (k: number, d: number, m: THREE.Material, z: number) => mesh(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.04, bevelSegments: 4 }), m, [0, 0, z], [k, k, 1]);
    const half = G(ex(0.82, 0.16, clay("#6d3580"), 0), ex(0.72, 0.05, clay("#f6e6c4"), 0.2)), flesh = ball(clay("#e8506a", { roughness: 0.2, clearcoat: 1 }), [0, -0.2, 0.28], [0.36, 0.42, 0.09]);
    half.add(flesh); const r = rnd(5), sd = clay("#ffd98a");
    for (let i = 0; i < 26; i++) { const a = r() * 6.28, q = Math.sqrt(r()) * 0.28; half.add(ball(sd, [Math.sin(a) * q, -0.2 + Math.cos(a) * q * 1.15, 0.355 - q * 0.09], 0.028)); }
    whole.position.set(-0.4, 0.1, -0.35); half.position.set(0.48, -0.16, 0.4); half.rotation.z = -0.22; whole.rotation.z = 0.14;
    return G(whole, half);
  },
  raspberry: () => berry("#f0306f"),
  blackberry: () => berry("#3a2558"),
  cabbage: () => {
    const g = G(ball(clay("#dcf3b0"), [0, 0.05, 0], [0.74, 0.72, 0.74])), vein = clay("#f0fbd8");
    const ring = (n: number, off: number, R: number, y: number, lean: number, w: number, h: number, c: string) => {
      for (let i = 0; i < n; i++) {
        const o = G(), q = new THREE.SphereGeometry(1, 64, 40), p = q.attributes.position;
        for (let k = 0; k < p.count; k++) {
          const x = p.getX(k), yy = p.getY(k), z = p.getZ(k), e = Math.hypot(x, yy) ** 4, a = Math.atan2(yy, x);
          p.setXYZ(k, x * w * (1 + e * 0.05 * Math.sin(a * 11)), yy * h * (1 + e * 0.05 * Math.sin(a * 11)), z * 0.07 - (x * x * 0.2 + yy * yy * 0.12) + e * 0.05 * Math.sin(a * 9));
        }
        q.computeVertexNormals();
        o.add(new THREE.Mesh(q, clay(c, { roughness: 0.55 })), tube([[0, -h * 0.9, 0.0], [0, -h * 0.2, 0.085], [0, h * 0.6, 0.03]], 0.028, vein));
        for (const s of [-1, 1]) for (const t of [-0.3, 0.12]) o.add(tube([[0, h * t, 0.08], [s * w * 0.28, h * (t + 0.2), 0.05], [s * w * 0.52, h * (t + 0.45), -0.03]], 0.016, vein));
        const a = off + (i / n) * 6.2832, pivot = G(o);
        o.position.set(0, y, R); o.rotation.x = lean; pivot.rotation.y = a; g.add(pivot);
      }
    };
    ring(4, 0.35, 0.72, 0.02, -0.12, 0.62, 0.74, "#bfe58a");
    ring(5, 0.0, 0.84, -0.12, 0.2, 0.66, 0.72, "#98d460");
    ring(6, 0.5, 0.92, -0.3, 0.62, 0.62, 0.66, "#6dbb48");
    g.rotation.x = 0.5; return g;
  },
  beet: () => {
    const m = clay("#a1184f", { roughness: 0.4 }), st = clay("#d02f62"), g = G(ball(m, [0, 0, 0], [0.82, 0.76, 0.82]), mesh(new THREE.ConeGeometry(0.3, 0.7, 32), m, [0, -0.9, 0], 1, [Math.PI, 0, 0]), mesh(new THREE.TorusGeometry(0.62, 0.012, 8, 48), clay("#7c0f3b"), [0, 0.42, 0], 1, [Math.PI / 2, 0, 0]));
    for (const [x, h] of [[-0.42, 1.5], [0, 1.75], [0.42, 1.5]]) g.add(tube([[x * 0.2, 0.65, 0], [x * 0.5, 1, 0], [x, h - 0.1, 0]], 0.06, st), ball(clay("#4aa83f"), [x * 1.15, h + 0.12, 0], [0.25, 0.47, 0.09], [0, 0, -x * 0.7]), ball(st, [x * 1.1, h, 0.085], [0.025, 0.36, 0.02], [0, 0, -x * 0.7]));
    return g;
  },
  pumpkin: () => { const g = G(grooved(clay("#ff8b1f", { roughness: 0.42 }), [1.2, 0.95, 1.2], 0.16, 0, 10), tube([[0, 0.72, 0], [0.02, 1.02, 0], [0.16, 1.2, 0.04]], 0.11, clay("#5f8f3a")), leaf([0.55, 1, 0.2], [0.4, 0, 0.1], 0.38)); g.rotation.x = 0.22; return g; },
  radish: () => {
    const g = G(ball(clay("#f02e68", { roughness: 0.28, clearcoat: 0.7 }), [0, 0, 0], [0.8, 0.78, 0.8]), ball(clay("#fff3f5"), [0, -0.42, 0], [0.6, 0.46, 0.6]), tube([[0, -0.8, 0], [0.03, -1.1, 0], [0.12, -1.35, 0]], 0.035, clay("#fff3f5")));
    for (const [x, h] of [[-0.5, 1.35], [0.03, 1.65], [0.5, 1.3]]) g.add(tube([[x * 0.2, 0.66, 0], [x * 0.6, 0.95, 0], [x, h - 0.15, 0]], 0.055, clay("#a3d977")), ball(leafGreen, [x * 1.12, h + 0.08, 0], [0.22, 0.42, 0.09], [0, 0, -x * 0.65]));
    return g;
  },
  zucchini: () => {
    const g = G(), m = clay("#3f9142", { roughness: 0.35 }), s = clay("#8fd06b");
    g.add(capsule(m, 0.46, 1.7));
    for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; g.add(ball(s, [Math.sin(a) * 0.45, 0, Math.cos(a) * 0.45], [0.045, 0.95, 0.03], [0, a, 0])); }
    g.add(mesh(new THREE.CylinderGeometry(0.16, 0.26, 0.36, 10), clay("#b9cf7a"), [0, 1.42, 0])); g.rotation.z = -0.85; return g;
  },
  cauliflower: () => {
    const g = G(), w = clay("#fff6df", { roughness: 0.75 }), r = rnd(11);
    for (let i = 0; i < 90; i++) { const u = r(), a = r() * 6.283, p = Math.acos(1 - u * 1.1); g.add(ball(w, [Math.sin(p) * Math.cos(a) * 0.78, Math.cos(p) * 0.62 + 0.1, Math.sin(p) * Math.sin(a) * 0.78], 0.17 + r() * 0.07)); }
    g.add(ball(w, [0, 0.05, 0], [0.8, 0.62, 0.8]));
    for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; g.add(ball(clay(i % 2 ? "#7cc255" : "#98d66d"), [Math.sin(a) * 0.82, -0.3, Math.cos(a) * 0.82], [0.4, 0.62, 0.12], [0.35, a, 0]).rotateX(0.02)); }
    g.rotation.x = 0.35; return g;
  },
  turnip: () => {
    const g = G(ball(clay("#ffd64a", { roughness: 0.4 }), [0, 0, 0], [1, 0.74, 1]), ball(clay("#b75fc0", { roughness: 0.4 }), [0, 0.2, 0], [0.9, 0.57, 0.9]), mesh(new THREE.ConeGeometry(0.24, 0.6, 32), clay("#ffd64a"), [0, -0.9, 0], 1, [Math.PI, 0, 0]));
    for (const [x, h] of [[-0.5, 1.25], [0, 1.55], [0.5, 1.25]]) g.add(tube([[x * 0.2, 0.6, 0], [x * 0.6, 0.9, 0], [x, h - 0.15, 0]], 0.06, clay("#a3d977")), ball(leafGreen, [x * 1.12, h + 0.1, 0], [0.23, 0.45, 0.09], [0, 0, -x * 0.65]));
    return g;
  },
  // pairs of opposites
  "l-long": () => caterpillar(9), "l-short": () => caterpillar(3),
  "l-tall": () => tower(5), "l-low": () => tower(2),
  "l-full": () => glass(0.92), "l-empty": () => glass(0),
};

function caterpillar(n: number) {
  const g = G(), a = clay("#7ed957"), b = clay("#ffd23e"), dark = clay("#2b2136", { roughness: 0.15 });
  for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 0.46, y = Math.sin(i * 1.1) * 0.1; g.add(ball(i % 2 ? b : a, [x, y, 0], 0.4), ball(clay("#ff8a5c"), [x, y - 0.38, 0.12], [0.09, 0.08, 0.1])); }
  const x = (n - (n - 1) / 2) * 0.46 - 0.04, h = G(ball(a, [0, 0, 0], 0.55)); h.position.set(x, 0.22, 0.1);
  for (const s of [-1, 1]) h.add(ball(clay("#ffffff", { roughness: 0.1 }), [0.08 + s * 0.15, 0.12, 0.46], [0.14, 0.17, 0.09]), ball(dark, [0.1 + s * 0.15, 0.12, 0.53], [0.08, 0.1, 0.05]), tube([[s * 0.16, 0.38, 0], [s * 0.2, 0.58, 0], [s * 0.28, 0.68, 0]], 0.03, dark), ball(clay("#ff6f7d"), [s * 0.29, 0.7, 0], 0.075));
  h.add(tube([[-0.06, -0.14, 0.53], [0.09, -0.22, 0.52], [0.24, -0.14, 0.49]], 0.02, dark)); g.add(h);
  g.add(frame(2.75, 1.2)); return g;
}
/** Invisible box that keeps two pictures of a pair at the same scale. */
const frame = (w: number, h: number) => mesh(new THREE.BoxGeometry(w * 2, h * 2, 0.01), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
function tower(n: number) {
  const c = ["#ff5a5f", "#ffc928", "#36b8ff", "#5cc552", "#a45cf0"], g = G(); g.add(frame(1.3, 1.95));
  for (let i = 0; i < n; i++) g.add(mesh(new RoundedBoxGeometry(0.72, 0.72, 0.72, 5, 0.1), clay(c[i], { roughness: 0.3 }), [(i % 2) * 0.05, -1.5 + i * 0.73, 0], 1, [0, 0.5 + i * 0.12, 0]));
  return g;
}
function glass(level: number) {
  const g = G(frame(1.35, 1.35)), m = new THREE.MeshPhysicalMaterial({ color: "#dff5ff", transparent: true, opacity: 0.36, roughness: 0.05, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false });
  g.add(mesh(new THREE.CylinderGeometry(0.82, 0.62, 2, 48, 1, true), m), mesh(new THREE.TorusGeometry(0.82, 0.045, 12, 48), clay("#bfe6fa", { roughness: 0.05 }), [0, 1, 0], 1, [Math.PI / 2, 0, 0]), mesh(new THREE.CylinderGeometry(0.62, 0.6, 0.12, 48), clay("#c9ebfb", { roughness: 0.05 }), [0, -1, 0]));
  if (level) { const h = 1.8 * level, top = 0.6 + (0.2 * (h + 0.06)) / 2; g.add(mesh(new THREE.CylinderGeometry(top, 0.59, h, 48), clay("#ff9a1f", { roughness: 0.2 }), [0, -0.93 + h / 2, 0]), mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.3, 16), clay("#ff5a78"), [0.25, 0.45, 0.1], 1, [0, 0, -0.25])); }
  g.rotation.x = 0.28; return g;
}

/** Paint blob: one soft shape, so colour is the only difference between cards. */
export function blob(hex: string) {
  const metal = hex === "#c9d1dc" || hex === "#e8b52a";
  const m = clay(hex, { metalness: metal ? 0.75 : 0, roughness: metal ? 0.16 : 0.28, clearcoat: 0.9, clearcoatRoughness: 0.12 }), g = new THREE.SphereGeometry(1, 128, 96), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const a = Math.atan2(v.y, v.x), r = Math.hypot(v.x, v.y), k = 1 + r * r * (0.075 * Math.sin(a * 7 + 0.6) + 0.07 * Math.sin(a * 3 + 1.1) + 0.04 * Math.sin(a * 2)); p.setXYZ(i, v.x * k, v.y * k, v.z * 0.5); }
  g.computeVertexNormals();
  return G(new THREE.Mesh(g, m), ball(m, [1.18, 0.82, 0], [0.16, 0.16, 0.12]), ball(m, [-1.22, -0.72, 0], [0.13, 0.13, 0.1]), ball(m, [1.2, -0.68, 0], [0.1, 0.1, 0.08]));
}

const poly = (n: number, r = 1, rot = Math.PI / 2) => Array.from({ length: n }, (_, i) => new THREE.Vector2(Math.cos(rot + (i / n) * 6.2832) * r, Math.sin(rot + (i / n) * 6.2832) * r));
/** Round the corners of a polygon. */
function round(pts: THREE.Vector2[], r: number) {
  const s = new THREE.Shape();
  pts.forEach((p, i) => {
    const a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length];
    const d = (q: THREE.Vector2) => p.clone().add(q.clone().sub(p).setLength(Math.min(r, q.distanceTo(p) * 0.45)));
    const s1 = d(a), s2 = d(b);
    i ? s.lineTo(s1.x, s1.y) : s.moveTo(s1.x, s1.y);
    s.quadraticCurveTo(p.x, p.y, s2.x, s2.y);
  });
  s.closePath(); return s;
}
export function solid(s: THREE.Shape | THREE.Shape[], color: string, depth = 0.32) {
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: 0.11, bevelSize: 0.09, bevelSegments: 10, curveSegments: 48 }); g.center();
  return new THREE.Mesh(g, clay(color, { roughness: 0.32, clearcoat: 0.7 }));
}
const V = (...a: number[]) => { const r: THREE.Vector2[] = []; for (let i = 0; i < a.length; i += 2) r.push(new THREE.Vector2(a[i], a[i + 1])); return r; };
const arcShape = (f: (s: THREE.Shape) => void) => { const s = new THREE.Shape(); f(s); return s; };
const tilt = (o: THREE.Object3D, x = 0.5, y = -0.6) => { o.rotation.set(x, y, 0); return o; };
const sm = (c: string) => clay(c, { roughness: 0.3, clearcoat: 0.7 });
export const SHAPES: Record<string, () => THREE.Object3D> = {
  circle: () => solid(new THREE.Shape(poly(96)), "#ff5a5f"),
  square: () => solid(round(V(-0.9, -0.9, 0.9, -0.9, 0.9, 0.9, -0.9, 0.9), 0.14), "#36a9ff"),
  triangle: () => solid(round(V(-1.05, -0.8, 1.05, -0.8, 0, 1), 0.16), "#ffc928"),
  rectangle: () => solid(round(V(-1.15, -0.65, 1.15, -0.65, 1.15, 0.65, -1.15, 0.65), 0.14), "#5cc552"),
  oval: () => solid(new THREE.Shape(poly(96).map((p) => p.set(p.x * 1.15, p.y * 0.74))), "#a45cf0"),
  star: () => solid(round(poly(10).map((p, i) => p.multiplyScalar(i % 2 ? 0.5 : 1.1)), 0.14), "#ffd21f"),
  heart: () => solid(arcShape((s) => { s.moveTo(0, -1); s.bezierCurveTo(-0.35, -0.6, -1.15, -0.15, -1.1, 0.42); s.bezierCurveTo(-1.05, 1.05, -0.25, 1.1, 0, 0.5); s.bezierCurveTo(0.25, 1.1, 1.05, 1.05, 1.1, 0.42); s.bezierCurveTo(1.15, -0.15, 0.35, -0.6, 0, -1); }), "#ff4d7a"),
  rhombus: () => solid(round(V(0, -1.15, 0.8, 0, 0, 1.15, -0.8, 0), 0.14), "#22c1c3"),
  pentagon: () => solid(round(poly(5, 1.05), 0.14), "#ff8a1f"),
  hexagon: () => solid(round(poly(6, 1.05), 0.14), "#f5b61f"),
  octagon: () => solid(round(poly(8, 1.05, Math.PI / 8), 0.12), "#f0433f"),
  trapezoid: () => solid(round(V(-1.15, -0.7, 1.15, -0.7, 0.6, 0.7, -0.6, 0.7), 0.14), "#7a6cf5"),
  crescent: () => { const m = solid(arcShape((s) => { s.absarc(0, 0, 1.05, 0.75, 5.53, false); s.absarc(0.62, 0, 0.74, 4.48, 1.8, true); }), "#ffd84a"); m.rotation.z = 0.35; return m; },
  cross: () => solid(round(V(-0.36, -1, 0.36, -1, 0.36, -0.36, 1, -0.36, 1, 0.36, 0.36, 0.36, 0.36, 1, -0.36, 1, -0.36, 0.36, -1, 0.36, -1, -0.36, -0.36, -0.36), 0.12), "#2fb56a"),
  ring: () => tilt(mesh(new THREE.TorusGeometry(0.82, 0.29, 32, 80), sm("#ff86bd")), 0.12, -0.18),
  semicircle: () => solid(arcShape((s) => { s.absarc(0, -0.45, 1.1, 0, Math.PI); s.closePath(); }), "#ff7a4d"),
  drop: () => solid(arcShape((s) => { s.moveTo(0, 1.2); s.bezierCurveTo(0.25, 0.6, 0.8, 0.2, 0.8, -0.35); s.bezierCurveTo(0.8, -0.85, 0.45, -1.1, 0, -1.1); s.bezierCurveTo(-0.45, -1.1, -0.8, -0.85, -0.8, -0.35); s.bezierCurveTo(-0.8, 0.2, -0.25, 0.6, 0, 1.2); }), "#3fb4ff"),
  arrow: () => solid(round(V(-1.1, -0.32, 0.1, -0.32, 0.1, -0.85, 1.15, 0, 0.1, 0.85, 0.1, 0.32, -1.1, 0.32), 0.12), "#3f7bff"),
  flower: () => { const g = G(); for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283; g.add(ball(sm("#ff86c8"), [Math.sin(a) * 0.66, Math.cos(a) * 0.66, 0], [0.43, 0.43, 0.22])); } g.add(ball(sm("#ffd23e"), [0, 0, 0.12], [0.42, 0.42, 0.28])); return g; },
  sphere: () => ball(sm("#36a9ff"), [0, 0, 0], 1),
  cube: () => tilt(mesh(new RoundedBoxGeometry(1.5, 1.5, 1.5, 6, 0.12), sm("#ff5a5f"))),
  cone: () => tilt(mesh(new THREE.LatheGeometry([[0, -0.92], [0.76, -0.92], [0.86, -0.84], [0.86, -0.72], [0.09, 1.05], [0.05, 1.13], [0, 1.15]].map(([x, y]) => new THREE.Vector2(x, y)), 64), sm("#ffb21f")), 0.28, 0),
  cylinder: () => tilt(mesh(new THREE.LatheGeometry([[0, -0.95], [0.68, -0.95], [0.77, -0.86], [0.77, 0.86], [0.68, 0.95], [0, 0.95]].map(([x, y]) => new THREE.Vector2(x, y)), 64), sm("#5cc552")), 0.38, 0),
  pyramid: () => { const g = new THREE.ConeGeometry(1.15, 1.6, 4).toNonIndexed(); g.computeVertexNormals(); return tilt(new THREE.Mesh(g, sm("#a45cf0")), 0.3, 0.45); },
};
export const DIGIT_COLORS = ["#ff5a5f", "#ff8a1f", "#f5b61f", "#5cc552", "#22c1c3", "#36a9ff", "#7a6cf5", "#a45cf0", "#ff6fb0", "#e8463a"];
