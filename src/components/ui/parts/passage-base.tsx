"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { paces, useStill } from "./button-parts";
import { dress } from "./dress";

export type PassageBaseProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** What shows, by a name of your own. When it changes, the new one comes in. */
    view?: string;
    /** What stands in it now. */
    children?: ReactNode;
    /** How the new one comes in. */
    effect?: "fade" | "slide";
    /** How fast, by name or in milliseconds. */
    speed?: "slow" | "normal" | "fast" | number;
  };

type Kept = { view: string; children: ReactNode };
const useBefore = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function PassageBase({
  view = "",
  children,
  effect = "fade",
  speed = "normal",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  moves,
  ...props
}: PassageBaseProps & {
  /** Where the new one comes from and the old one goes to, from one view to another. */
  moves?: (from: string, to: string) => readonly [comes: string, goes: string];
}) {
  const still = useStill(motion);
  const [now, setNow] = useState<Kept>({ view, children });
  const [old, setOld] = useState<Kept | null>(null);
  if (now.view !== view) {
    setOld(still ? null : now);
    setNow({ view, children });
  } else if (now.children !== children) setNow({ view, children });
  const box = useRef<HTMLDivElement>(null);
  const time = typeof speed === "number" ? speed : paces[speed];
  const from = old?.view;
  const [comes, goes] =
    from === undefined
      ? ["0 0", "0 0"]
      : (moves?.(from, view) ?? (effect === "slide" ? ["0 0.75rem", "0 0"] : ["0 0", "0 0"]));
  useBefore(() => {
    if (from === undefined) return;
    const element = box.current;
    const parts = {
      next: element?.querySelector<HTMLElement>(":scope > [data-now]"),
      last: element?.querySelector<HTMLElement>(":scope > [data-old]"),
    };
    const ease = "cubic-bezier(0.22, 1, 0.36, 1)";
    const all = [
      parts.next?.animate?.(
        [
          { opacity: 0, translate: comes },
          { opacity: 1, translate: "0 0" },
        ],
        { duration: time, easing: ease },
      ),
      parts.last?.animate?.(
        [
          { opacity: 1, translate: "0 0" },
          { opacity: 0, translate: goes },
        ],
        { duration: time * 0.6, easing: ease, fill: "forwards" },
      ),
    ];
    const timer = setTimeout(() => setOld(null), time);
    return () => {
      clearTimeout(timer);
      all.forEach((each) => each?.cancel());
    };
  }, [from, view, comes, goes, time]);
  const shown = old && old.view !== view ? [old, now] : [now];
  return (
    <div
      {...props}
      ref={box}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "relative w-full min-w-0",
        old && "overflow-clip",
      )}
    >
      {shown.map((each) => {
        const gone = each !== now;
        return (
          <div
            key={each.view}
            data-now={gone ? undefined : ""}
            data-old={gone ? "" : undefined}
            inert={gone}
            aria-hidden={gone || undefined}
            className={cn("min-w-0", gone && "pointer-events-none absolute inset-x-0 top-0")}
          >
            {each.children}
          </div>
        );
      })}
    </div>
  );
}
