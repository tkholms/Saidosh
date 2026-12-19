"use client";
import { useSyncExternalStore } from "react";
import type { CharacterId } from "@/characters/models";
import type { CategoryId } from "./content";

/** Everything the app remembers. It stays on this device and holds nothing personal. */
export interface Progress {
  character: CharacterId | null;
  music: boolean;
  effects: boolean;
  /** Difficulty 1..5 and the current run of easy or hard rounds, per category. */
  levels: Partial<Record<CategoryId, { level: number; run: number }>>;
  /** How many times each game was finished: "fruits.find" → 3. */
  games: Record<string, number>;
  visited: Partial<Record<CategoryId, number>>;
  /** Per object: times met and times recognised at the first try. */
  items: Record<string, [seen: number, known: number]>;
}
const EMPTY: Progress = { character: null, music: true, effects: true, levels: {}, games: {}, visited: {}, items: {} };

const DB = "saidosh", STORE = "progress", KEY = "v1";
const open = () =>
  new Promise<IDBDatabase>((ok, no) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  });

let state = EMPTY;
let db: IDBDatabase | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function flush() {
  clearTimeout(timer);
  timer = undefined;
  try {
    db?.transaction(STORE, "readwrite").objectStore(STORE).put(state, KEY);
  } catch {
    /* private mode or full disk: keep playing from memory */
  }
}

export async function loadProgress() {
  try {
    db = await open();
    const saved = await new Promise<Progress | undefined>((ok, no) => {
      const r = db!.transaction(STORE).objectStore(STORE).get(KEY);
      r.onsuccess = () => ok(r.result);
      r.onerror = () => no(r.error);
    });
    if (saved) state = { ...EMPTY, ...saved };
  } catch {
    /* storage unavailable */
  }
  addEventListener("pagehide", flush);
  document.addEventListener("visibilitychange", () => document.hidden && flush());
  listeners.forEach((l) => l());
}

export const progress = () => state;
export function update(fn: (s: Progress) => Partial<Progress>) {
  state = { ...state, ...fn(state) };
  listeners.forEach((l) => l());
  timer ??= setTimeout(flush, 150);
}
export const useProgress = () =>
  useSyncExternalStore((l) => (listeners.add(l), () => listeners.delete(l)), () => state, () => EMPTY);
