"use client";

import { useCallback, useEffect, useState, type RefObject } from "react";

/** How much there is before and after what a box shows, up to `size` pixels. It grows with the first pixels, so nothing jumps. */
export function useEdges(
  ref: RefObject<HTMLElement | null>,
  { down = false, size = 32, active = true }: { down?: boolean; size?: number; active?: boolean } = {},
) {
  const [more, setMore] = useState({ before: 0, after: 0 });
  const read = useCallback(() => {
    const area = ref.current;
    if (!area) return;
    const at = down ? area.scrollTop : Math.abs(area.scrollLeft);
    const left = down ? area.scrollHeight - area.clientHeight : area.scrollWidth - area.clientWidth;
    const next = { before: Math.round(Math.min(size, at)), after: Math.round(Math.max(0, Math.min(size, left - at))) };
    setMore((now) => (now.before === next.before && now.after === next.after ? now : next));
  }, [ref, down, size]);
  useEffect(() => {
    const area = ref.current;
    if (!active || !area || typeof ResizeObserver === "undefined") return;
    const watch = new ResizeObserver(read);
    watch.observe(area);
    for (const child of area.children) watch.observe(child);
    return () => watch.disconnect();
  });
  return { ...more, read };
}

/** A mask, so it fits on any surface. It needs `--fade-before` and `--fade-after`. */
export const fadeSideways =
  "[mask-image:linear-gradient(to_right,transparent,black_var(--fade-before),black_calc(100%-var(--fade-after)),transparent)] rtl:[mask-image:linear-gradient(to_left,transparent,black_var(--fade-before),black_calc(100%-var(--fade-after)),transparent)]";
