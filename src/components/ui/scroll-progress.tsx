"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { useStill } from "./parts/button-parts";
import { dress } from "./parts/dress";

export type ScrollProgressProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** Follows the whole page, or the part that scrolls around it. Put it first in there. */
    of?: "page" | "parent";
    /** What it is, for screen readers. */
    label?: string;
    /** Runs with how far it is, from 0 to 100. */
    onValueChange?: (percent: number) => void;
  };

/** The nearest element around this one that scrolls. */
function scrollerOf(element: HTMLElement) {
  for (let up = element.parentElement; up; up = up.parentElement)
    if (/auto|scroll/.test(getComputedStyle(up).overflowY)) return up;
  return document.documentElement;
}

export function ScrollProgress({
  of = "page",
  label = "How far you have read",
  onValueChange,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: ScrollProgressProps) {
  const line = useRef<HTMLDivElement>(null);
  const still = useStill(motion);
  const [value, setValue] = useState(0);
  const tell = useRef(onValueChange);
  useEffect(() => void (tell.current = onValueChange));
  useEffect(() => {
    const element = of === "parent" && line.current ? scrollerOf(line.current) : document.documentElement;
    const from = element === document.documentElement ? window : element;
    let last = -1;
    const read = () => {
      const room = element.scrollHeight - element.clientHeight;
      const next = room > 0 ? Math.round(Math.min(1, Math.max(0, element.scrollTop / room)) * 1000) / 10 : 0;
      if (next === last) return;
      last = next;
      setValue(next);
      tell.current?.(next);
    };
    read();
    from.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      from.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, [of]);
  return (
    <div
      {...props}
      ref={line}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value)}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "pointer-events-none top-0 z-10 h-0.5 w-full",
        of === "page" ? "fixed inset-x-0" : "sticky -mb-0.5",
      )}
    >
      <div
        className={cn(
          "h-full origin-left bg-(--btn-tone) rtl:origin-right",
          !still && "transition-transform duration-150 ease-out",
        )}
        style={{ transform: `scaleX(${value / 100})` }}
      />
    </div>
  );
}
