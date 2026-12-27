"use client";

import { useCallback, useRef, type ComponentProps, type ReactNode } from "react";
import { useScrollPart } from "@/hooks/use-scroll-part";
import type { Look } from "@/lib/look";
import { useStill } from "./parts/button-parts";
import { dress } from "./parts/dress";
import { join } from "./parts/field-parts";

export type ScrollRevealProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** What comes in. */
    children?: ReactNode;
    /** Fades in, or fades in and rises a little. */
    effect?: "fade" | "rise";
    /** Every child comes in by itself, as it gets there. For a list or a grid. */
    each?: boolean;
    /** Goes back out when people scroll up again. */
    again?: boolean;
  };

const RISE = 20;

export function ScrollReveal({
  children,
  effect = "rise",
  each = false,
  again = false,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ref,
  ...props
}: ScrollRevealProps) {
  const box = useRef<HTMLDivElement>(null);
  const still = useStill(motion);
  const most = useRef(0);
  const draw = useCallback(
    (part: number) => {
      const element = box.current;
      if (!element) return;
      most.current = again ? part : Math.max(most.current, part);
      const parts = each ? ([...element.children] as HTMLElement[]) : [element];
      parts.forEach((one, index) => {
        // Each one starts a little after the one before, and all are there at the end.
        const wait = parts.length > 1 ? (index / (parts.length - 1)) * 0.6 : 0;
        const done = Math.min(1, Math.max(0, (most.current - wait) / (parts.length > 1 ? 0.4 : 1)));
        const eased = 1 - (1 - done) ** 2;
        one.style.opacity = done === 1 ? "" : String(Math.round(eased * 1000) / 1000);
        one.style.transform =
          done === 1 || effect === "fade" ? "" : `translateY(${Math.round((1 - eased) * RISE * 10) / 10}px)`;
      });
    },
    [each, effect, again],
  );
  useScrollPart(box, draw, { from: 1, to: each ? 0.5 : 0.7, settled: true, active: !still });
  return (
    <div {...props} ref={join(box, ref)} {...dress({ accent, theme, motion, corners, className, style }, "min-w-0")}>
      {children}
    </div>
  );
}
