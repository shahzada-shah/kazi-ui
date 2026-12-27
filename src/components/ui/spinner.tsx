"use client";

import type { ComponentProps, ReactNode } from "react";
import type { Look } from "@/lib/look";
import { Spinner as Ring } from "./parts/button-parts";
import type { ButtonSize } from "./parts/button-props";
import { dress } from "./parts/dress";

export type SpinnerProps = ComponentProps<"span"> &
  Look & {
    /** 16, 20 or 28 pixels. */
    size?: ButtonSize;
    /** What a screen reader says, when no words show beside it. */
    label?: string;
    /** Words beside it, such as what is loading. */
    children?: ReactNode;
  };

const sizes = {
  small: "text-[0.8125rem] [--ring:1rem]",
  medium: "text-sm [--ring:1.25rem]",
  large: "text-base [--ring:1.75rem]",
};

export function Spinner({
  size = "medium",
  label = "Loading",
  children,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: SpinnerProps) {
  return (
    <span
      role="status"
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "inline-flex items-center gap-2.5 align-middle",
        sizes[size],
      )}
    >
      {/* The same ring a busy button has. */}
      <span aria-hidden className="flex text-[calc(var(--ring)/1.05)] leading-none text-(--btn-tone)">
        <Ring />
      </span>
      {children ? <span className="text-(--btn-muted)">{children}</span> : <span className="sr-only">{label}</span>}
    </span>
  );
}
