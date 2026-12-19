import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { ball, capsule, clay, mesh, tube, type V3 } from "../../src/characters/kit";
import { ITEMS, SHAPES } from "./items";

/** Painted-clay landscapes, one per category. The middle stays calm because games sit on top of it. */
export interface Theme { sky: [string, string]; hills: string[]; props: (put: Put, r: () => number) => void }
type Put = (o: THREE.Object3D, x: number, z: number, s?: number, ry?: number) => void;
const M = (c: string) => clay(c, { roughness: 0.7, clearcoat: 0.05 });
const G = (...o: THREE.Object3D[]) => { const g = new THREE.Group(); g.add(...o); return g; };
const tree = (c: string, c2 = c) => G(capsule(M("#a06a3f"), 0.16, 0.9, [0, 0.5, 0]), ball(M(c), [0, 1.7, 0], [0.8, 0.85, 0.8]), ball(M(c2), [-0.5, 1.35, 0.2], 0.5), ball(M(c), [0.52, 1.4, 0.15], 0.48));
const fir = (c: string) => G(capsule(M("#8a5a38"), 0.14, 0.5, [0, 0.3, 0]), ...[0, 1, 2].map((i) => mesh(new THREE.ConeGeometry(0.85 - i * 0.2, 1, 32), M(c), [0, 1 + i * 0.6, 0])));
const bush = (c: string) => G(ball(M(c), [0, 0.3, 0], [0.6, 0.48, 0.5]), ball(M(c), [0.5, 0.2, 0.1], 0.36), ball(M(c), [-0.5, 0.22, 0.1], 0.38));
const flower = (c: string) => { const g = G(tube([[0, 0, 0], [0.03, 0.4, 0], [0, 0.75, 0]], 0.035, M("#4fae4a"))); for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.28; g.add(ball(M(c), [Math.sin(a) * 0.19, 0.8 + Math.cos(a) * 0.19, 0.02], [0.13, 0.13, 0.06])); } g.add(ball(M("#ffd23e"), [0, 0.8, 0.07], 0.1)); return g; };
const house = (w: string, r: string) => G(mesh(new RoundedBoxGeometry(1.6, 1.3, 1.3, 4, 0.1), M(w), [0, 0.65, 0]), mesh(new THREE.ConeGeometry(1.35, 0.9, 4), M(r), [0, 1.7, 0], 1, [0, Math.PI / 4, 0]), mesh(new RoundedBoxGeometry(0.4, 0.75, 0.1, 4, 0.05), M("#8a5a38"), [0, 0.4, 0.66]), ball(M("#bfe9ff"), [0.5, 0.8, 0.65], [0.17, 0.17, 0.05]), ball(M("#bfe9ff"), [-0.5, 0.8, 0.65], [0.17, 0.17, 0.05]));
const lift = (o: THREE.Object3D, y: number, s = 1) => { o.position.y = y; o.scale.setScalar(s); return G(o); };
const both = (put: Put, f: (i: number) => THREE.Object3D, list: [number, number, number?][]) => list.forEach(([x, z, s], i) => put(f(i), x, z, s ?? 1, (i * 1.7) % 1 - 0.5));
const SIDES: [number, number, number?][] = [[-8.2, -4, 1.4], [8, -4.5, 1.5], [-5.6, -8, 1.2], [5.8, -8.5, 1.2], [-11, -9, 1.6], [11.2, -9, 1.6]];
const FRONT: [number, number, number?][] = [[-6.4, 0.4, 1], [6.3, 0.2, 1], [-4.6, 2.3, 0.9], [4.7, 2.4, 0.9], [-7.8, 1.6, 1], [7.6, 1.8, 1], [-2.6, 3.4, 0.7], [2.9, 3.5, 0.7]];

export const THEMES: Record<string, Theme> = {
  menu: { sky: ["#7fd3ff", "#e9fbff"], hills: ["#8fdc6b", "#79cf5c", "#a8e67c", "#63bf55"], props: (p) => { both(p, (i) => (i % 2 ? tree("#55b84f", "#6cca5e") : tree("#ff9fc4", "#ffb9d4")), SIDES); p(house("#fff0d6", "#ff7a5c"), -2.6, -10, 1.3); both(p, (i) => flower(["#ff6f7d", "#ffd23e", "#a45cf0", "#ff9fd0"][i % 4]), FRONT); } },
  colors: { sky: ["#ffd0e4", "#fff4df"], hills: ["#ff9ec2", "#ffc56b", "#9be07c", "#7cc8ff"], props: (p) => { ["#ff5a5f", "#ff9a3c", "#ffd93b", "#5fd068", "#44b5ff", "#9a6bff"].forEach((c, i) => p(mesh(new THREE.TorusGeometry(8.6 - i * 0.55, 0.3, 16, 90, Math.PI), M(c), [0, -1, 0]), 0, -15 + i * 0.02)); both(p, (i) => lift(ball(M(["#ff5a5f", "#44b5ff", "#ffd93b", "#9a6bff", "#5fd068", "#ff8a1f"][i % 6]), [0, 0.4, 0], [0.75, 0.5, 0.75]), 0), FRONT); } },
  fruits: { sky: ["#ffdf9e", "#fff8e2"], hills: ["#a9dd66", "#c4e877", "#8fd05a", "#7ac24f"], props: (p) => { both(p, (i) => { const t = tree("#58b64c", "#6ac45a"); for (let k = 0; k < 7; k++) t.add(ball(M(i % 2 ? "#ff9a2e" : "#f0433f"), [Math.sin(k * 2.1) * 0.7, 1.3 + ((k * 37) % 10) / 10, 0.55 + Math.cos(k) * 0.15], 0.14)); return t; }, SIDES); both(p, (i) => lift(ITEMS[["plum", "apricot", "persimmon", "pomegranate"][i % 4]](), 0.4, 0.42), FRONT); } },
  vegetables: { sky: ["#bdeeff", "#f3fff0"], hills: ["#9bd86a", "#b98355", "#a8744a", "#8f623e"], props: (p) => { both(p, (i) => (i % 2 ? bush("#5cb84f") : fir("#4fa85a")), SIDES); p(house("#ffe7c2", "#d9534a"), 3, -11, 1.4); both(p, (i) => lift(ITEMS[["cabbage", "pumpkin", "beet", "radish"][i % 4]](), 0.35, 0.48), FRONT); } },
  animals: { sky: ["#a6e5ff", "#f4fdff"], hills: ["#b6dd72", "#8ccf64", "#6fbe5a", "#5bab50"], props: (p) => { both(p, (i) => (i % 2 ? fir("#3f9c5c") : tree("#4cab50", "#62bd5c")), [...SIDES, [-3.4, -12, 1.3], [3.8, -12, 1.3]]); p(house("#ff8577", "#b8473f"), -1, -13, 1.6); both(p, (i) => (i % 2 ? bush("#6cc45a") : ball(M("#c4ccd8"), [0, 0.2, 0], [0.5, 0.36, 0.42])), FRONT); } },
  objects: { sky: ["#ffe0b8", "#fff5e4"], hills: ["#ffd79a", "#f6bd78", "#eeaa66", "#e59a58"], props: (p, r) => { const cs = ["#ff5a5f", "#36a9ff", "#ffc928", "#5cc552", "#a45cf0"]; both(p, (i) => G(...[0, 1, 2].slice(0, 1 + (i % 3)).map((k) => mesh(new RoundedBoxGeometry(1.1, 1.1, 1.1, 5, 0.14), M(cs[(i + k) % 5]), [k * 0.1, 0.55 + k * 1.1, 0], 1, [0, r(), 0]))), SIDES); both(p, (i) => (i % 2 ? ball(M(cs[i % 5]), [0, 0.4, 0], 0.45) : mesh(new RoundedBoxGeometry(0.75, 0.75, 0.75, 5, 0.1), M(cs[(i + 2) % 5]), [0, 0.37, 0], 1, [0, r() * 2, 0])), FRONT); } },
  shapes: { sky: ["#d9ccff", "#f7f1ff"], hills: ["#b8a2ff", "#a58cf8", "#9377f0", "#7f63e3"], props: (p) => { const k = ["cube", "cone", "cylinder", "sphere", "pyramid", "star", "ring", "heart"]; both(p, (i) => lift(SHAPES[k[i % 5]](), 1, 1.1), SIDES); both(p, (i) => lift(SHAPES[k[(i + 3) % 8]](), 0.5, 0.5), FRONT); } },
  numbers: { sky: ["#b5ecff", "#effcff"], hills: ["#63d4d6", "#4cc6cb", "#38b3bd", "#2aa0ad"], props: (p) => { both(p, (i) => { const c = ["#ff5a5f", "#ffc928", "#5cc552", "#a45cf0", "#ff8a1f", "#ff6fb0"]; return G(...Array.from({ length: 1 + (i % 4) }, (_, k) => ball(M(c[(i + k) % 6]), [0, 0.55 + k * 0.85, 0], 0.6 - k * 0.07))); }, SIDES); both(p, (i) => G(...Array.from({ length: 1 + (i % 3) }, (_, k) => ball(M("#ffe27a"), [k * 0.55, 0.22, 0], 0.25))), FRONT); } },
  sounds: { sky: ["#ffc9d6", "#fff1ea"], hills: ["#ff9d8a", "#ff8a7c", "#f4766c", "#e6645f"], props: (p) => { const drum = (c: string) => G(mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.9, 40), M(c), [0, 0.5, 0]), mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.1, 40), M("#fff6e6"), [0, 0.98, 0]), mesh(new THREE.TorusGeometry(0.75, 0.07, 12, 40), M("#ffd23e"), [0, 0.94, 0], 1, [Math.PI / 2, 0, 0]), mesh(new THREE.TorusGeometry(0.75, 0.07, 12, 40), M("#ffd23e"), [0, 0.1, 0], 1, [Math.PI / 2, 0, 0])); const note = (c: string) => G(ball(M(c), [0, 0.3, 0], [0.36, 0.27, 0.2], [0, 0, 0.3]), capsule(M(c), 0.06, 1.1, [0.3, 0.95, 0]), tube([[0.3, 1.5, 0], [0.6, 1.3, 0], [0.65, 0.95, 0]], 0.08, M(c))); both(p, (i) => (i % 2 ? drum("#36a9ff") : note("#7a4de0")), SIDES); both(p, (i) => (i % 2 ? note(["#ffd23e", "#36a9ff", "#5cc552"][i % 3]) : drum(["#a45cf0", "#22c1c3"][(i / 2) % 2])), FRONT.map(([x, z, s]) => [x, z, (s ?? 1) * 0.7])); } },
  logic: { sky: ["#c7f0da", "#f4fff5"], hills: ["#7ed9b0", "#62cb9f", "#4bb98d", "#3aa67c"], props: (p) => { both(p, (i) => lift(ITEMS["l-tall"](), 1.95, 1), SIDES); both(p, (i) => bush(i % 2 ? "#ffd25a" : "#ff9f6b"), FRONT); } },
};

export function buildScene(name: string, seed = 3) {
  const t = THEMES[name], scene = new THREE.Scene();
  let s = seed; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const cv = document.createElement("canvas"); cv.width = 8; cv.height = 512;
  const c = cv.getContext("2d")!, g = c.createLinearGradient(0, 0, 0, 380); g.addColorStop(0, t.sky[0]); g.addColorStop(1, t.sky[1]); c.fillStyle = g; c.fillRect(0, 0, 8, 512);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; scene.background = tex;
  scene.fog = new THREE.Fog(t.sky[1], 12, 46);
  const hills: [V3, V3][] = [[[-9, -6.2, -20], [13, 8.4, 8]], [[10, -6.6, -18], [14, 8.4, 8]], [[0, -7, -8], [24, 7.4, 9]], [[0, -9, 3], [26, 9, 8]]];
  const meshes = hills.map(([p, q], i) => ball(M(t.hills[i]), p, q)); scene.add(...meshes);
  const ray = new THREE.Raycaster(); meshes.forEach((m) => m.updateMatrixWorld());
  t.props((o, x, z, k = 1, ry = 0) => { ray.set(new THREE.Vector3(x, 30, z), new THREE.Vector3(0, -1, 0)); const h = ray.intersectObjects(meshes)[0]; o.position.set(o.position.x + x, o.position.y + (h ? h.point.y : 0) - 0.05, o.position.z + z); o.scale.multiplyScalar(k); o.rotation.y += ry; scene.add(o); }, r);
  if (name !== "colors") scene.add(ball(clay("#ffd84a", { emissive: "#ffb800", emissiveIntensity: 0.35 }), [8.5, 11.5, -24], 1.7));
  const cloud = M("#ffffff"); cloud.fog = false;
  for (const [x, y, k] of [[-8, 10, 1.2], [3, 12.6, 0.9], [-1.5, 8.2, 0.6], [13, 7.6, 1]] as const) for (const [a, b, q] of [[0, 0, 1], [1, -0.15, 0.75], [-1, -0.2, 0.7], [0.5, 0.45, 0.7]]) scene.add(ball(cloud, [x + a * k, y + b * k, -24], [q * k, q * k * 0.8, q * k * 0.6]));
  return scene;
}
