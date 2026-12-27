"use client";

import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { dress } from "./parts/dress";

export type SurfaceProps = ComponentProps<"div"> &
  Look & {
    /** The element it is. */
    as?: "div" | "section" | "article" | "aside" | "header" | "footer" | "main";
    /** Which of the grays it has: the page, a panel on it, something above a panel, or a quiet fill. */
    level?: "background" | "surface" | "raised" | "tile";
    /** A thin line around it. */
    border?: boolean;
    /** How round it is, in pixels. A theme with square corners still wins. */
    radius?: 0 | 6 | 8 | 12 | 16;
    /** The room inside, in pixels. */
    padding?: 0 | 4 | 8 | 12 | 16 | 24;
  };

const levels = {
  background: "bg-(--background,var(--btn-panel))",
  surface: "bg-(--btn-panel)",
  raised: "bg-(--btn-float)",
  tile: "bg-(--btn-soft)",
};
const corner = {
  0: "",
  6: "rounded-[min(0.375rem,var(--btn-corner))]",
  8: "rounded-[min(0.5rem,var(--btn-corner))]",
  12: "rounded-[min(0.75rem,var(--btn-corner))]",
  16: "rounded-[min(1rem,var(--btn-corner))]",
};
const rooms = { 0: "", 4: "p-1", 8: "p-2", 12: "p-3", 16: "p-4", 24: "p-6" };

/** One of the grays that everything stands on. */
export function Surface({
  as = "div",
  level = "surface",
  border = level !== "tile" && level !== "background",
  radius = 12,
  padding = 16,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: SurfaceProps) {
  const Part = as as "div";
  return (
    <Part
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "min-w-0",
        levels[level],
        border && "border border-(--btn-line)",
        cn(corner[radius], rooms[padding]),
      )}
    />
  );
}
