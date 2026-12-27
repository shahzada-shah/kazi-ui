"use client";

import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { lineInside } from "./parts/button-parts";
import { join } from "./parts/field-parts";
import { dress } from "./parts/dress";

export type ScrollAreaProps = ComponentProps<"div"> &
  Look & {
    /** Which way it scrolls. */
    direction?: "down" | "sideways" | "both";
    /** The most it is high, such as `20rem`. Left out, it is as high as its place. */
    maxHeight?: string;
    /** What is in it, for screen readers. */
    label?: string;
    /** A thin line at each side where there is more. */
    edges?: boolean;
    /** When the bar shows: only while someone is there, or always. */
    bar?: "hover" | "always";
    /** What is inside, as long or as wide as it needs to be. */
    children?: ReactNode;
  };

const ways = {
  down: "overflow-x-hidden overflow-y-auto",
  sideways: "overflow-x-auto overflow-y-hidden",
  both: "overflow-auto",
};
const NONE = { top: false, bottom: false, start: false, end: false };

export function ScrollArea({
  direction = "down",
  maxHeight,
  label = "More to scroll",
  edges = true,
  bar = "always",
  children,
  ref,
  onScroll,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: ScrollAreaProps) {
  const box = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState(NONE);
  const read = () => {
    const area = box.current;
    if (!area) return;
    const [x, y] = [Math.abs(area.scrollLeft), area.scrollTop];
    const next = {
      top: y > 1,
      bottom: y + area.clientHeight < area.scrollHeight - 1,
      start: x > 1,
      end: x + area.clientWidth < area.scrollWidth - 1,
    };
    setMore((now) => (Object.entries(next).every(([side, on]) => now[side as keyof typeof now] === on) ? now : next));
  };
  useEffect(() => {
    if (!edges || typeof ResizeObserver === "undefined") return;
    const watch = new ResizeObserver(read);
    if (box.current) watch.observe(box.current);
    if (box.current?.firstElementChild) watch.observe(box.current.firstElementChild);
    return () => watch.disconnect();
  }, [edges]);
  const line = "pointer-events-none absolute z-1 bg-(--btn-line) transition-opacity duration-150";
  return (
    <div
      {...dress(
        { accent, theme, motion, corners, className, style },
        "relative flex min-h-0 w-full min-w-0 flex-col overflow-clip",
      )}
    >
      <div
        role="region"
        aria-label={label}
        tabIndex={0}
        {...props}
        ref={join(box, ref)}
        onScroll={(event) => {
          onScroll?.(event);
          if (edges) read();
        }}
        className={cn(
          "min-h-0 flex-1 overscroll-contain [scrollbar-width:thin]",
          bar === "always"
            ? "[scrollbar-color:var(--btn-faint)_transparent]"
            : "[scrollbar-color:transparent_transparent] hover:[scrollbar-color:var(--btn-faint)_transparent] focus-visible:[scrollbar-color:var(--btn-faint)_transparent]",
          ways[direction],
          direction !== "down" && "[contain:inline-size]",
          lineInside,
        )}
        style={{ maxHeight }}
      >
        <div className={cn(direction !== "down" && "w-max min-w-full")}>{children}</div>
      </div>
      {edges && (
        <>
          <span aria-hidden className={cn(line, "inset-x-0 top-0 h-px", !more.top && "opacity-0")} />
          <span aria-hidden className={cn(line, "inset-x-0 bottom-0 h-px", !more.bottom && "opacity-0")} />
          <span aria-hidden className={cn(line, "inset-y-0 start-0 w-px", !more.start && "opacity-0")} />
          <span aria-hidden className={cn(line, "inset-y-0 end-0 w-px", !more.end && "opacity-0")} />
        </>
      )}
    </div>
  );
}
