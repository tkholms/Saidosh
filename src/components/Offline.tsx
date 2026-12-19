"use client";
import { useEffect, useState } from "react";

/** Registers the service worker and shows how much is already stored for playing without a connection. */
export function useOffline() {
  const [part, setPart] = useState<number | null>(null);
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const heard = (e: MessageEvent) => { if (e.data?.type === "cache") setPart(e.data.done / e.data.total); };
    navigator.serviceWorker.addEventListener("message", heard);
    navigator.serviceWorker.register("sw.js").then(async () => {
      const ready = await navigator.serviceWorker.ready;
      ready.active?.postMessage("fill");
      void navigator.storage?.persist?.().catch(() => false);
    }).catch(() => undefined);
    const again = () => void navigator.serviceWorker.ready.then((r) => r.active?.postMessage("fill"));
    addEventListener("online", again);
    return () => { navigator.serviceWorker.removeEventListener("message", heard); removeEventListener("online", again); };
  }, []);
  return part;
}

export function OfflineBadge({ part }: { part: number | null }) {
  if (part === null) return null;
  const ready = part >= 1;
  return (
    <span className="offline" data-ready={ready} role="status" aria-label={ready ? "Можно играть без интернета" : `Сохраняю игры: ${Math.floor(part * 100)} процентов`}>
      <svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15" /><circle cx="18" cy="18" r="15" pathLength="100" strokeDasharray={`${part * 100} 100`} className="bar" />{ready ? <path d="m11 18.500 5 5 9.500-10.500" /> : <path d="M18 10v13m-5.500-5 5.500 5.500 5.500-5.500" />}</svg>
    </span>
  );
}
