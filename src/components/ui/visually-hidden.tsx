"use client";

import type { ComponentProps } from "react";
import type { Look } from "@/lib/look";
import { dress } from "./parts/dress";

export type VisuallyHiddenProps = ComponentProps<"span"> &
  Look & {
    /** The element it is. */
    as?: "span" | "div" | "h2" | "h3" | "p";
    /** Shows it while the keyboard is on something inside, such as a link. */
    focusable?: boolean;
  };

/** Words that only screen readers say. */
export function VisuallyHidden({
  as = "span",
  focusable = false,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: VisuallyHiddenProps) {
  const Part = as as "span";
  return (
    <Part
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        focusable
          ? "not-focus-within:sr-only inline-block rounded-[min(0.5rem,var(--btn-corner))] [&_a]:rounded-[inherit]"
          : "sr-only",
      )}
    />
  );
}
