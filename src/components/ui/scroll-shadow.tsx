"use client";

import { useRef, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { fadeSideways, useEdges } from "@/hooks/use-edges";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { lineInside } from "./parts/button-parts";
import { join } from "./parts/field-parts";
import { dress } from "./parts/dress";

export type ScrollShadowProps = ComponentProps<"div"> &
  Look & {
    /** Which way it scrolls. */
    direction?: "down" | "sideways";
    /** How far the fade reaches, in pixels. */
    size?: number;
    /** The most it is high, such as `20rem`. Left out, it is as high as its place. */
    maxHeight?: string;
    /** What is in it, for screen readers. */
    label?: string;
    /** Takes the bar away. The fade is then the only sign that there is more. */
    hideBar?: boolean;
    /** What is inside, as long or as wide as it needs to be. */
    children?: ReactNode;
  };

/** Fades what scrolls at each side where there is more. It is a mask, so it fits on any surface. */
export function ScrollShadow({
  direction = "down",
  size = 32,
  maxHeight,
  label = "More to scroll",
  hideBar = false,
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
}: ScrollShadowProps) {
  const box = useRef<HTMLDivElement>(null);
  const down = direction === "down";
  const { before, after, read } = useEdges(box, { down, size });
  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      {...props}
      ref={join(box, ref)}
      onScroll={(event) => {
        onScroll?.(event);
        read();
      }}
      data-before={before > 0 || undefined}
      data-after={after > 0 || undefined}
      {...dress(
        {
          accent,
          theme,
          motion,
          corners,
          className,
          style: { maxHeight, "--fade-before": `${before}px`, "--fade-after": `${after}px`, ...style } as CSSProperties,
        },
        "min-h-0 w-full min-w-0 overscroll-contain focus-visible:[mask-image:none]!",
        hideBar ? "[scrollbar-width:none]" : "[scrollbar-color:var(--btn-faint)_transparent] [scrollbar-width:thin]",
        down
          ? "overflow-x-hidden overflow-y-auto [mask-image:linear-gradient(to_bottom,transparent,black_var(--fade-before),black_calc(100%-var(--fade-after)),transparent)]"
          : cn("overflow-x-auto overflow-y-hidden [contain:inline-size]", fadeSideways),
        lineInside,
      )}
    >
      <div className={cn(!down && "w-max min-w-full")}>{children}</div>
    </div>
  );
}
