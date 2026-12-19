export const pick = <T,>(a: readonly T[]): T => a[Math.floor(Math.random() * a.length)];
export function shuffle<T>(a: readonly T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}
export function weighted<T>(a: readonly T[], w: (x: T) => number): T {
  const ws = a.map(w);
  let t = Math.random() * ws.reduce((s, x) => s + x, 0);
  for (let i = 0; i < a.length; i++) if ((t -= ws[i]) <= 0) return a[i];
  return a[a.length - 1];
}
