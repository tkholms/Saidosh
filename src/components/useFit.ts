"use client";
import { useCallback, useState } from "react";

/** Largest square cell so that n cells fit into the box, plus the number of columns. */
export function useFit(n: number, o: { gap?: number; max?: number; ratio?: number; stretch?: number } = {}) {
  const { gap = 16, max = 260, ratio = 1, stretch = 1 } = o;
  const [box, setBox] = useState({ w: 0, h: 0 });
  const ref = useCallback((el: HTMLElement | null) => {
    if (!el) return;
    const read = () => {
      const c = getComputedStyle(el), w = el.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight), h = el.clientHeight - parseFloat(c.paddingTop) - parseFloat(c.paddingBottom);
      setBox((b) => (Math.abs(b.w - w) < 1 && Math.abs(b.h - h) < 1 ? b : { w, h }));
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const g = Math.min(gap, Math.max(8, Math.min(box.w, box.h) * 0.045));
  let size = 0, cols = 1;
  for (let c = 1; c <= n; c++) {
    const rows = Math.ceil(n / c), s = Math.min((box.w - g * (c - 1)) / c, (box.h - g * (rows - 1)) / rows / ratio);
    // prefer full rows when the difference is small
    const tidy = n % c === 0 ? 1.06 : 1;
    if (s * tidy > size * (n % cols === 0 ? 1.06 : 1) + 0.5) { size = s; cols = c; }
  }
  size = Math.floor(Math.min(max, size));
  // on tall screens tiles may grow a little in height
  const rows = Math.ceil(n / cols), tall = Math.floor(Math.max(size * ratio, Math.min(size * stretch, (box.h - g * (rows - 1)) / rows)));
  return { ref, box, size, cols, gap: g, grid: { display: "grid", gridTemplateColumns: `repeat(${cols}, ${size}px)`, gridAutoRows: `${tall}px`, gap: g, placeContent: "center", width: "100%", height: "100%" } as const };
}
