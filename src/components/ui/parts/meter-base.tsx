"use client";

import { onScreen } from "@/lib/on-screen";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { fact, useStill } from "./button-parts";
import type { ButtonSize } from "./button-props";
import { dress } from "./dress";

export type Meter = {
  label: string;
  value: number;
  /** What is full for this one. */
  max?: number;
  icon?: ReactNode;
  /** A quieter line under it. */
  hint?: ReactNode;
};

export type MeterBaseProps = Omit<ComponentProps<"ul">, "children"> &
  Look & {
    /** What is measured, and how full each one is. */
    meters?: readonly Meter[];
    /** What they have in common, for screen readers. */
    label?: string;
    /** Under each other, or side by side where there is room. */
    layout?: "stack" | "row";
    /** How large it is. */
    size?: ButtonSize;
    /** What is full when a meter does not say so itself. */
    max?: number;
    /** Writes the value of one. */
    format?: (value: number, max: number) => string;
  };

const NONE: readonly Meter[] = [];
const sizes = {
  small: "text-[0.8125rem] [--thick:0.25rem]",
  medium: "text-sm [--thick:0.375rem]",
  large: "text-base [--thick:0.625rem]",
};
const share = (value: number, max: number) => `${Math.round((value / (max || 1)) * 100)}%`;

export function MeterBase({
  meters = NONE,
  label = "Levels",
  layout = "stack",
  size = "medium",
  max = 100,
  format = share,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: MeterBaseProps) {
  const still = useStill(motion);
  return (
    <ul
      role="list"
      aria-label={label}
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "m-0 grid w-full min-w-0 list-none gap-x-6 gap-y-4 p-0 text-start",
        layout === "row" && "grid-cols-[repeat(auto-fit,minmax(min(8rem,100%),1fr))]",
        sizes[size],
      )}
    >
      {meters.map(({ label: name, value, max: full = max, icon, hint }) => {
        const part = Math.min(1, Math.max(0, value / (full || 1)));
        const text = format(value, full);
        return (
          <li key={name} className="min-w-0">
            <div className="mb-2 flex items-baseline justify-between gap-3">
              <span className="flex min-w-0 items-center gap-2 font-medium [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-(--btn-muted)">
                {icon && (
                  <span aria-hidden className="flex">
                    {icon}
                  </span>
                )}
                <span className="truncate">{name}</span>
              </span>
              <span aria-hidden className={cn("shrink-0 text-(--btn-muted)", fact)}>
                {text}
              </span>
            </div>
            <div
              role="meter"
              aria-label={name}
              aria-valuemin={0}
              aria-valuemax={full}
              aria-valuenow={Math.min(full, Math.max(0, value))}
              aria-valuetext={text}
              ref={onScreen}
              className="h-(--thick) overflow-hidden rounded-(--btn-corner) bg-(--btn-soft-hover) rtl:-scale-x-100"
            >
              <span
                className="kazi-grow-x block h-full rounded-[inherit] bg-(--btn-live)"
                style={{
                  translate: `${(part - 1) * 100}% 0`,
                  transition: still ? "none" : "translate 600ms cubic-bezier(0.22, 1, 0.36, 1)",
                }}
              />
            </div>
            {hint && <p className="mt-1.5 text-[0.8125rem] text-pretty text-(--btn-muted)">{hint}</p>}
          </li>
        );
      })}
    </ul>
  );
}
