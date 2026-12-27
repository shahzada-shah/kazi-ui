"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { SOFT } from "./button-parts";

/** Follows the height of what is inside in one calm move. When it is not on, it adds nothing. */
export function Smooth({ on, still, children }: { on: boolean; still: boolean; children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const [box, content] = [outer.current, inner.current];
    if (!on || still || !box || !content || typeof ResizeObserver === "undefined") return;
    let last = content.offsetHeight;
    let running: Animation | undefined;
    const watch = new ResizeObserver(() => {
      const next = content.offsetHeight;
      if (next === last) return;
      const from = running?.playState === "running" ? box.offsetHeight : last;
      last = next;
      running?.cancel();
      // It just came into sight, or went out of it.
      if (!from || !next) return void (box.style.overflow = "");
      box.style.overflow = "clip";
      running = box.animate([{ height: `${from}px` }, { height: `${next}px` }], { duration: 300, easing: SOFT });
      running.onfinish = () => void (box.style.overflow = "");
    });
    watch.observe(content);
    return () => {
      watch.disconnect();
      running?.cancel();
    };
  }, [on, still]);
  if (!on) return children;
  return (
    <div ref={outer} className="min-w-0">
      <div ref={inner} className="flow-root">
        {children}
      </div>
    </div>
  );
}
