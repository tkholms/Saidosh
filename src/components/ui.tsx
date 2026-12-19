"use client";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { audio } from "@/lib/audio";

type P = ButtonHTMLAttributes<HTMLButtonElement> & { tone?: string; children: ReactNode };

/** Round control with a soft plastic look. */
export function RoundButton({ tone = "white", className = "", children, onClick, ...r }: P) {
  return (
    <button type="button" {...r} className={`round-button ${className}`} data-tone={tone} onClick={(e) => { audio.unlock(); audio.fx("tap"); onClick?.(e); }}>
      {children}
    </button>
  );
}

const S = { fill: "none", stroke: "currentColor", strokeWidth: 3.2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
export const Icon = {
  Home: () => <svg viewBox="0 0 24 24"><path fill="currentColor" d="M11 3.2 2.9 10.4c-.8.8-.3 2 .8 2H5v6.4C5 20 5.9 21 7.100 21H9.500v-4.600c0-.8.6-1.400 1.400-1.400h2.200c.8 0 1.400.6 1.400 1.400V21h2.400c1.200 0 2.100-1 2.100-2.200v-6.400h1.300c1.100 0 1.600-1.200.8-2L13 3.200a1.500 1.500 0 0 0-2 0Z" /></svg>,
  Back: () => <svg viewBox="0 0 24 24" {...S}><path d="M14.500 5 7.500 12l7 7" strokeWidth="4.200" /></svg>,
  Next: () => <svg viewBox="0 0 24 24"><path fill="currentColor" d="M7 4.600v14.800c0 1.300 1.400 2.100 2.500 1.400l11.200-7.400c1-.7 1-2.100 0-2.800L9.500 3.200C8.400 2.500 7 3.300 7 4.600Z" /></svg>,
  Again: () => <svg viewBox="0 0 24 24" {...S}><path d="M19.500 12a7.500 7.500 0 1 1-2.400-5.500" /><path d="M19.800 2.800v4.700h-4.700" /></svg>,
  Music: ({ off }: { off?: boolean }) => <svg viewBox="0 0 24 24"><path fill="currentColor" d="M20 3.100v12.600a3.400 3.400 0 1 1-2.600-3.300V7.300L10 8.900v8.800a3.400 3.400 0 1 1-2.600-3.300V5.600c0-.6.4-1.100 1-1.200l10-2.300c.8-.2 1.600.4 1.600 1Z" />{off && <path d="M3 3 21 21" stroke="#f0433f" strokeWidth="3.400" strokeLinecap="round" />}</svg>,
  Sound: ({ off }: { off?: boolean }) => <svg viewBox="0 0 24 24"><path fill="currentColor" d="M3 9.500v5c0 .8.6 1.500 1.500 1.500H7l4.300 3.700c.9.8 2.200.1 2.200-1.100V5.400c0-1.200-1.300-1.900-2.200-1.100L7 8H4.500C3.600 8 3 8.700 3 9.500Z" /><path {...S} strokeWidth="2.600" d="M16.800 9a4.300 4.300 0 0 1 0 6M19.400 6.300a8 8 0 0 1 0 11.400" />{off && <path d="M3 3 21 21" stroke="#f0433f" strokeWidth="3.400" strokeLinecap="round" />}</svg>,
};

/** Illustration that never starts a drag, a long-press menu or a selection. */
export const Pic = ({ src, label = "", className = "", style }: { src: string; label?: string; className?: string; style?: React.CSSProperties }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={src} alt={label} draggable={false} className={`pic ${className}`} style={style} />
);

/** Confetti and stars, pure CSS. */
export function Burst({ big = false }: { big?: boolean }) {
  const n = big ? 40 : 14;
  return (
    <div className={`burst ${big ? "burst-big" : ""}`} aria-hidden>
      {Array.from({ length: n }, (_, i) => (
        <i key={i} style={{ "--a": `${(i / n) * 360 + (i % 3) * 9}deg`, "--d": `${(big ? 30 : 7) + ((i * 37) % 10) * (big ? 2.4 : 0.6)}vmin`, "--c": ["#ff5a5f", "#ffd21f", "#36a9ff", "#5cc552", "#a45cf0", "#ff86bd"][i % 6], "--t": `${((i * 53) % 10) * (big ? 45 : 12)}ms` } as React.CSSProperties} />
      ))}
    </div>
  );
}
