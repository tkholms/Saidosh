import * as THREE from "three";
import opentype from "opentype.js";
import { BUILDERS, type CharacterId } from "../../src/characters/models";
import { Animator, type Mood } from "../../src/characters/animator";
import { light, setupRenderer } from "../../src/characters/kit";
import { blob, DIGIT_COLORS, ITEMS, SHAPES, solid } from "./items";
import { buildScene } from "./scenes";

const R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
setupRenderer(R);
R.setPixelRatio(1);
const stage = new THREE.Scene();
light(stage, R);
const env = stage.environment;
let font: opentype.Font;

function fit(o: THREE.Object3D, size: number, pad = 1.06) {
  R.setSize(size, size);
  R.shadowMap.enabled = false;
  stage.add(o);
  o.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(o, true), c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3());
  const h = (Math.max(s.x, s.y) / 2) * pad, cam = new THREE.OrthographicCamera(-h, h, h, -h, 0.1, 100);
  cam.position.set(c.x, c.y, 50);
  cam.lookAt(c);
  R.render(stage, cam);
  stage.remove(o);
  return R.domElement.toDataURL("image/png");
}
const api = {
  item: (n: string, size = 512) => fit(ITEMS[n](), size),
  shape: (n: string, size = 512) => { const o = SHAPES[n](); if (!o.rotation.x && !o.rotation.y) o.rotation.set(-0.12, 0.3, o.rotation.z); return fit(new THREE.Group().add(o), size); },
  color: (hex: string, size = 512) => fit(blob(hex), size),
  async digit(n: number, size = 512) {
    const path = font.getPath(String(n), 0, 0, 2), sp = new THREE.ShapePath();
    for (const c of path.commands) {
      if (c.type === "M") sp.moveTo(c.x, -c.y); else if (c.type === "L") sp.lineTo(c.x, -c.y);
      else if (c.type === "Q") sp.quadraticCurveTo(c.x1, -c.y1, c.x, -c.y); else if (c.type === "C") sp.bezierCurveTo(c.x1, -c.y1, c.x2, -c.y2, c.x, -c.y);
    }
    const g = new THREE.Group();
    let shapes = THREE.ShapeUtils.area(sp.subPaths[0].getPoints()) > 0 ? sp.toShapes(true) : sp.toShapes(false);
    const m = solid(shapes, DIGIT_COLORS[(n - 1) % 10], 0.34);
    m.rotation.set(-0.12, 0.32, 0);
    g.add(m);
    return fit(g, size, 1.08);
  },
  mascot(id: CharacterId, mood: Mood, at = 0.9, size = 640, speech = 0) {
    const rig = BUILDERS[id](), a = new Animator(rig);
    a.play(mood, 99);
    a.speech = speech;
    for (let t = 0; t < at; t += 1 / 60) a.update(1 / 60);
    R.setSize(size, size);
    const cam = new THREE.PerspectiveCamera(24, 1, 0.1, 50);
    cam.position.set(0, 1.9, 8.2);
    cam.lookAt(0, 1.5, 0);
    stage.add(rig.root);
    R.render(stage, cam);
    stage.remove(rig.root);
    return R.domElement.toDataURL("image/png");
  },
  icon(id: CharacterId, size = 1024) {
    const rig = BUILDERS[id](), a = new Animator(rig);
    a.speech = 0.6;
    for (let t = 0; t < 1; t += 1 / 60) a.update(1 / 60);
    rig.root.rotation.y = 0;
    R.setSize(size, size);
    const cam = new THREE.PerspectiveCamera(13, 1, 0.1, 50);
    cam.position.set(0, 2.05, 8.6);
    cam.lookAt(0, 1.92, 0);
    stage.add(rig.root);
    R.render(stage, cam);
    stage.remove(rig.root);
    return R.domElement.toDataURL("image/png");
  },
  scene(name: string, w = 1600, h = 1200) {
    const s = buildScene(name);
    s.environment = env;
    s.environmentIntensity = 0.45;
    s.add(new THREE.HemisphereLight("#ffffff", "#e7d6ff", 1.25));
    const k = new THREE.DirectionalLight("#fff0d4", 2.3);
    k.position.set(9, 16, 9);
    k.castShadow = true;
    k.shadow.mapSize.set(2048, 2048);
    Object.assign(k.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, near: 1, far: 60 });
    k.shadow.radius = 6;
    k.shadow.bias = -0.0006;
    k.shadow.normalBias = 0.05;
    s.add(k);
    s.traverse((o) => { if (o instanceof THREE.Mesh) { o.castShadow = o.position.z > -23; o.receiveShadow = true; } });
    R.shadowMap.enabled = true;
    R.shadowMap.type = THREE.PCFSoftShadowMap;
    R.setSize(w, h);
    const cam = new THREE.PerspectiveCamera(40, w / h, 0.1, 100);
    cam.position.set(0, 4.6, 15);
    cam.lookAt(0, 3.4, 0);
    R.render(s, cam);
    return R.domElement.toDataURL("image/png");
  },
  async ready() { font = opentype.parse(await (await fetch("font.woff")).arrayBuffer()); },
};
(window as unknown as { art: typeof api }).art = api;
