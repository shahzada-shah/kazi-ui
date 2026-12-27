"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";

type Spot = { element: HTMLElement; left: number; top: number; width: number; height: number };
const SOFT = "cubic-bezier(0.22, 1, 0.36, 1)";

/**
 * Things in a list glide to their new places when others come and go, or when the order changes.
 * They are found by `data-flow`, which is a name of their own. A new one fades in.
 * With `ghosts`, one that is gone fades out where it stood. The list then has to be positioned.
 */
export function useReflow(
  list: RefObject<HTMLElement | null>,
  on: boolean,
  { ghosts = false, time = 200 }: { ghosts?: boolean; time?: number } = {},
) {
  const last = useRef<{ width: number; spots: Map<string, Spot> } | null>(null);
  useLayoutEffect(() => {
    const root = list.current;
    if (!root || !on) return void (last.current = null);
    const spots = new Map<string, Spot>();
    for (const element of root.querySelectorAll<HTMLElement>("[data-flow]"))
      spots.set(element.dataset.flow!, {
        element,
        left: element.offsetLeft,
        top: element.offsetTop,
        width: element.offsetWidth,
        height: element.offsetHeight,
      });
    const before = last.current;
    last.current = { width: root.offsetWidth, spots };
    // When the place itself changed its width, everything moved for that reason.
    if (!before || before.width !== root.offsetWidth) return;
    for (const [name, now] of spots) {
      const was = before.spots.get(name);
      if (!was) now.element.animate([{ opacity: 0 }, { opacity: 1 }], { duration: time, easing: SOFT });
      else if (was.left !== now.left || was.top !== now.top)
        now.element.animate([{ translate: `${was.left - now.left}px ${was.top - now.top}px` }, { translate: "0 0" }], {
          duration: time,
          easing: SOFT,
        });
    }
    if (!ghosts) return;
    for (const [name, { element, left, top, width, height }] of before.spots) {
      if (spots.has(name)) continue;
      const ghost = element.cloneNode(true) as HTMLElement;
      for (const each of [ghost, ...ghost.querySelectorAll("[id]")]) each.removeAttribute("id");
      ghost.removeAttribute("data-flow");
      ghost.setAttribute("aria-hidden", "true");
      ghost.inert = true;
      Object.assign(ghost.style, {
        position: "absolute",
        left: `${left}px`,
        top: `${top}px`,
        width: `${width}px`,
        height: `${height}px`,
        margin: "0",
        pointerEvents: "none",
      });
      root.append(ghost);
      const away = () => ghost.remove();
      ghost
        .animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: Math.min(150, time),
          easing: "ease-out",
          fill: "forwards",
        })
        .finished.then(away, away);
    }
  });
}
