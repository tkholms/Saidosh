import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/** Small modelling kit shared by the mascots and the illustration renderer. */
export type V3 = [number, number, number];

export function clay(color: THREE.ColorRepresentation, o: THREE.MeshPhysicalMaterialParameters = {}) {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.48,
    clearcoat: 0.35,
    clearcoatRoughness: 0.35,
    sheen: 0.5,
    sheenRoughness: 0.5,
    sheenColor: new THREE.Color(color).lerp(new THREE.Color("#ffffff"), 0.5),
    ...o,
  });
}

export function mesh(g: THREE.BufferGeometry, m: THREE.Material, p: V3 = [0, 0, 0], s: V3 | number = 1, r: V3 = [0, 0, 0]) {
  const x = new THREE.Mesh(g, m);
  x.position.set(...p);
  if (typeof s === "number") x.scale.setScalar(s);
  else x.scale.set(...s);
  x.rotation.set(...r);
  return x;
}

const SPHERE = new THREE.SphereGeometry(1, 40, 28);
export const ball = (m: THREE.Material, p: V3, s: V3 | number, r?: V3) => mesh(SPHERE, m, p, s, r);

export const capsule = (m: THREE.Material, radius: number, length: number, p: V3 = [0, 0, 0], r?: V3) =>
  mesh(new THREE.CapsuleGeometry(radius, length, 10, 24), m, p, 1, r);

export function tube(points: V3[], radius: number, m: THREE.Material, closed = false) {
  const c = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), closed);
  return new THREE.Mesh(new THREE.TubeGeometry(c, 48, radius, 14, closed), m);
}

/** Arc of a torus, opening upwards (a smile) or downwards (a happy closed eye). */
export function arc(m: THREE.Material, radius: number, thick: number, sweep: number, smile: boolean) {
  const g = new THREE.TorusGeometry(radius, thick, 10, 28, sweep);
  g.rotateZ((smile ? -Math.PI / 2 : Math.PI / 2) - sweep / 2);
  return new THREE.Mesh(g, m);
}

/** Put a flat patch on an ellipsoid surface; theta turns around Y from the front, phi goes up. */
export function patch(m: THREE.Material, radii: V3, theta: number, phi: number, size: [number, number], spin = 0) {
  const n = new THREE.Vector3(Math.sin(theta) * Math.cos(phi), Math.sin(phi), Math.cos(theta) * Math.cos(phi));
  const p = new THREE.Vector3(n.x * radii[0], n.y * radii[1], n.z * radii[2]);
  const normal = new THREE.Vector3(n.x / radii[0], n.y / radii[1], n.z / radii[2]).normalize();
  const x = new THREE.Mesh(SPHERE, m);
  x.scale.set(size[0], size[1], 0.028);
  x.position.copy(p);
  x.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal);
  x.rotateZ(spin);
  return x;
}

export function light(scene: THREE.Scene, renderer: THREE.WebGLRenderer) {
  const pm = new THREE.PMREMGenerator(renderer);
  const env = pm.fromScene(new RoomEnvironment(), 0.06);
  pm.dispose();
  scene.environment = env.texture;
  scene.environmentIntensity = 0.45;
  scene.add(new THREE.HemisphereLight("#fff7ea", "#b9a6f5", 0.8));
  const key = new THREE.DirectionalLight("#fff1da", 1.75);
  key.position.set(-3, 5, 5);
  scene.add(key);
  const rim = new THREE.DirectionalLight("#bfe0ff", 1.3);
  rim.position.set(4, 3, -4);
  scene.add(rim);
  return { env, key };
}

export function setupRenderer(r: THREE.WebGLRenderer) {
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.NoToneMapping;
  r.setClearColor(0x000000, 0);
}
