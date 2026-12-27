"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Outline, shaped } from "./parts/shaped";
import { dress } from "./parts/dress";

export type AspectRatioProps = ComponentProps<"div"> &
  Look & {
    /** Its shape, such as `16 / 9` or `1`. */
    ratio?: string | number;
    /** A thin line around it. */
    outlined?: boolean;
    /** What fills it: a picture, a map, a film or an element of your own. */
    children?: ReactNode;
  };

export function AspectRatio({
  ratio = "16 / 9",
  outlined = false,
  children,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: AspectRatioProps) {
  const dressed = dress({ accent, theme, motion, corners, className, style }, cn(shaped, "w-full min-w-0"));
  return (
    <div {...props} {...dressed} style={{ aspectRatio: ratio, ...dressed.style }}>
      {children}
      {outlined && <Outline />}
    </div>
  );
}
