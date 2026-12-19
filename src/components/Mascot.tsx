"use client";
import { useEffect, useRef, useState } from "react";
import type { CharacterId } from "@/characters/models";
import type { Mood } from "@/characters/animator";
import { audio } from "@/lib/audio";
import { img } from "@/lib/content";
import { mascot } from "@/lib/mascotBus";

export const MASCOT_NAME: Record<CharacterId, string> = { saidosh: "Барсик", lola: "Лола", robik: "Робик" };

/**
 * Live 3D mascot. three.js is loaded on demand; until it is ready, and on devices
 * without WebGL, a pre-rendered picture of the same model is shown.
 */
export function Mascot({ id, listen = true, mood = "idle", talking }: { id: CharacterId; listen?: boolean; mood?: Mood; talking?: boolean }) {
  const holder = useRef<HTMLDivElement>(null);
  const play = useRef<((m: Mood, s?: number) => void) | null>(null);
  const talk = useRef(talking);
  talk.current = talking;
  const [live, setLive] = useState(false);
  const [still, setStill] = useState<"idle" | "greet" | "happy">("idle");

  useEffect(() => {
    let dead = false, stop = () => {};
    setLive(false);
    (async () => {
      const [THREE, { BUILDERS }, { Animator }, { light, setupRenderer }] = await Promise.all([import("three"), import("@/characters/models"), import("@/characters/animator"), import("@/characters/kit")]);
      const el = holder.current;
      if (dead || !el) return;
      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
      } catch {
        return; // the picture stays
      }
      setupRenderer(renderer);
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      const scene = new THREE.Scene(), { env } = light(scene, renderer);
      const rig = BUILDERS[id](), anim = new Animator(rig);
      scene.add(rig.root);
      // soft contact shadow
      const c = document.createElement("canvas");
      c.width = c.height = 64;
      const g = c.getContext("2d")!, gr = g.createRadialGradient(32, 32, 2, 32, 32, 31);
      gr.addColorStop(0, "rgba(40,50,90,.42)");
      gr.addColorStop(1, "rgba(40,50,90,0)");
      g.fillStyle = gr;
      g.fillRect(0, 0, 64, 64);
      const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2, 1.1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
      shadow.rotation.x = -Math.PI / 2;
      scene.add(shadow);
      const cam = new THREE.PerspectiveCamera(24, 1, 0.1, 50);
      const size = () => {
        const w = el.clientWidth || 1, h = el.clientHeight || 1;
        renderer.setSize(w, h, false);
        cam.aspect = w / h;
        const d = Math.max(8.1, 8.1 * (0.8 / cam.aspect));
        cam.position.set(0, 1.5 + d * 0.05, d);
        cam.lookAt(0, 1.46, 0);
        cam.updateProjectionMatrix();
      };
      el.appendChild(renderer.domElement);
      size();
      const ro = new ResizeObserver(size);
      ro.observe(el);
      const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      let last = performance.now(), acc = 0, raf = 0;
      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        acc += dt;
        if (acc < 1 / 45) return; // smooth enough, easy on the battery
        anim.speech = talk.current === false ? 0 : audio.level();
        anim.update(acc, calm);
        acc = 0;
        shadow.scale.setScalar(1 - rig.root.position.y * 0.8);
        renderer.render(scene, cam);
      };
      raf = requestAnimationFrame(frame);
      play.current = (m, s) => anim.play(m, s);
      if (mood !== "idle") anim.play(mood, 2.6);
      const lost = (e: Event) => { e.preventDefault(); setLive(false); };
      renderer.domElement.addEventListener("webglcontextlost", lost);
      renderer.domElement.addEventListener("webglcontextrestored", () => setLive(true));
      setLive(true);
      stop = () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        play.current = null;
        scene.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); (o.material as { dispose(): void }).dispose(); } });
        env.dispose();
        renderer.dispose();
        renderer.forceContextLoss();
        renderer.domElement.remove();
      };
    })().catch(() => undefined);
    return () => { dead = true; stop(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => { play.current?.(mood, 2.6); }, [mood]);

  useEffect(() => {
    if (!listen) return;
    let t: ReturnType<typeof setTimeout>;
    const off = mascot.on((m, s) => {
      play.current?.(m, s);
      setStill(m === "greet" ? "greet" : m === "happy" ? "happy" : "idle");
      clearTimeout(t);
      t = setTimeout(() => setStill("idle"), (s ?? 2.2) * 1000);
    });
    return () => { clearTimeout(t); off(); };
  }, [listen]);

  return (
    <div ref={holder} className="mascot" data-live={live}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={img(`${id}-${still}`)} alt={MASCOT_NAME[id]} draggable={false} />
    </div>
  );
}
