"use client";

import { onScreen } from "@/lib/on-screen";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { fact, useStill } from "./button-parts";
import type { ButtonSize } from "./button-props";
import { dress } from "./dress";

export type GaugeBaseProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** Where it stands. */
    value?: number;
    /** The least it can be. */
    min?: number;
    /** The most it can be. */
    max?: number;
    /** What it measures. */
    label?: string;
    /** A quieter line under it. */
    hint?: ReactNode;
    /** Writes the value, and the ends of the arc. */
    format?: (value: number) => string;
    /** Half a circle, or most of one. */
    shape?: "arc" | "dial";
    /** How large it is. */
    size?: ButtonSize;
    /** Leaves out the numbers at the ends. */
    hideEnds?: boolean;
  };

/** A point on the arc, for an angle in degrees with 0 at the top. */
export const onArc = (radius: number, angle: number) =>
  [50 + radius * Math.sin((angle * Math.PI) / 180), 50 - radius * Math.cos((angle * Math.PI) / 180)].map((each) =>
    Number(each.toFixed(2)),
  );
const across = { small: 112, medium: 168, large: 240 };
const plain = (value: number) => value.toLocaleString("en-US");

export function GaugeBase({
  value = 0,
  min = 0,
  max = 100,
  label = "Level",
  hint,
  format = plain,
  shape = "arc",
  size = "medium",
  hideEnds = false,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  marks,
  says,
  ...props
}: GaugeBaseProps & {
  /** Drawn on the arc. It gets the angle of a value. */
  marks?: (angle: (value: number) => number) => ReactNode;
  /** Added to what a screen reader hears. */
  says?: string;
}) {
  const still = useStill(motion);
  const reach = shape === "arc" ? 90 : 135;
  const part = Math.min(1, Math.max(0, (value - min) / (max - min || 1)));
  const angle = (at: number) => -reach + Math.min(1, Math.max(0, (at - min) / (max - min || 1))) * reach * 2;
  const [from, to] = [onArc(44, -reach), onArc(44, reach)];
  const arc = `M${from.join(" ")}A44 44 0 ${reach > 90 ? 1 : 0} 1 ${to.join(" ")}`;
  const tall = shape === "arc" ? 56 : 86;
  const thick = size === "small" ? 6 : 5;
  return (
    <div
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "inline-grid max-w-full justify-items-center text-center text-sm",
      )}
    >
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={Math.min(max, Math.max(min, value))}
        aria-valuetext={`${format(value)}${says ? `, ${says}` : ""}`}
        ref={onScreen}
        className="relative max-w-full"
        style={{ width: across[size] }}
      >
        <svg
          aria-hidden
          viewBox={`0 0 100 ${tall}`}
          fill="none"
          strokeLinecap="round"
          className="block w-full overflow-visible"
        >
          <path d={arc} strokeWidth={thick} className="stroke-(--btn-soft-hover)" />
          <path
            d={arc}
            pathLength={1}
            strokeWidth={thick}
            strokeDasharray="1 2"
            className="kazi-fill stroke-(--btn-live)"
            style={{
              strokeDashoffset: 1 - part,
              opacity: part === 0 ? 0 : 1,
              transition: still ? "none" : "stroke-dashoffset 600ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          />
          {marks?.(angle)}
        </svg>
        <span
          aria-hidden
          className={cn(
            "absolute inset-x-0 grid place-items-center leading-none font-medium tracking-[-0.02em] tabular-nums",
            shape === "arc" ? "bottom-[6%]" : "inset-y-0 pt-[8%]",
            { small: "text-lg", medium: "text-[1.75rem]", large: "text-[2.5rem]" }[size],
          )}
        >
          {format(value)}
        </span>
      </div>
      {!hideEnds && (
        <div
          aria-hidden
          className={cn("flex justify-between gap-4 text-(--btn-muted)", fact, shape === "arc" ? "mt-1.5" : "-mt-1")}
          style={{ width: shape === "arc" ? "100%" : "72%" }}
        >
          <span>{format(min)}</span>
          <span>{format(max)}</span>
        </div>
      )}
      <p className="mt-2 font-medium text-pretty">{label}</p>
      {hint && <p className="mt-0.5 text-[0.8125rem] text-pretty text-(--btn-muted)">{hint}</p>}
    </div>
  );
}
