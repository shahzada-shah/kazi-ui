"use client";

import { cn } from "@/lib/cn";
import type { ComponentProps } from "react";
import type { Look } from "@/lib/look";
import { dress } from "./parts/dress";

export type SparklineProps = Omit<ComponentProps<"span">, "children"> &
  Look & {
    /** The numbers, oldest first. */
    values?: readonly number[];
    /** A line, a line with a fill, or thin bars. */
    variant?: "line" | "area" | "bar";
    /** What it shows. A screen reader hears it before the numbers. */
    label?: string;
    /** The whole sentence a screen reader hears, in place of the built-in one. */
    summary?: string;
    /** Writes a number. */
    format?: (value: number) => string;
    /** A dot at the last point of a line. */
    last?: boolean;
    /** Its size, in pixels. */
    width?: number;
    /** How high it is, in pixels. */
    height?: number;
  };

const NONE: readonly number[] = [];
const plain = (value: number) => value.toLocaleString("en-US");

export function Sparkline({
  values = NONE,
  variant = "line",
  label = "Trend",
  summary,
  format = plain,
  last = true,
  width = 96,
  height = 28,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: SparklineProps) {
  const bars = variant === "bar";
  const [low, high] = values.length
    ? [Math.min(...values, ...(bars ? [0] : [])), Math.max(...values, ...(bars ? [0] : []))]
    : [0, 1];
  const pad = bars ? 0 : 3;
  const x = (index: number) => pad + (values.length < 2 ? 0.5 : index / (values.length - 1)) * (width - pad * 2);
  const y = (value: number) => pad + (1 - (high === low ? 0.5 : (value - low) / (high - low))) * (height - pad * 2);
  const points = values.map((value, index) => `${x(index).toFixed(1)} ${y(value).toFixed(1)}`).join("L");
  const said =
    summary ??
    (values.length
      ? `${label}: from ${format(values[0])} to ${format(values[values.length - 1])}, lowest ${format(Math.min(...values))}, highest ${format(Math.max(...values))}`
      : `${label}: no numbers yet`);
  const slot = width / Math.max(1, values.length);
  const wide = Math.max(1, Math.min(slot * 0.7, 6));
  return (
    <span
      role="img"
      aria-label={said}
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "inline-block shrink-0 align-middle text-(--btn-live)",
      )}
    >
      <svg
        aria-hidden
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        fill="none"
        className={cn("block max-w-full", !bars && "kazi-draw")}
      >
        {!values.length && <path d={`M0 ${height / 2}H${width}`} stroke="var(--btn-line)" strokeDasharray="3 3" />}
        {bars
          ? values.map((value, index) => (
              <rect
                key={index}
                className="kazi-grow-y [transform-box:fill-box]"
                style={{ ["--step" as string]: index }}
                x={index * slot + (slot - wide) / 2}
                y={Math.min(y(value), y(0))}
                width={wide}
                height={Math.max(1, Math.abs(y(value) - y(0)))}
                rx={Math.min(1, wide / 2)}
                fill="currentColor"
                opacity={index === values.length - 1 ? 1 : 0.45}
              />
            ))
          : values.length > 0 && (
              <>
                {variant === "area" && (
                  <path
                    d={`M${points}L${x(values.length - 1)} ${height}L${x(0)} ${height}Z`}
                    fill="currentColor"
                    opacity="0.1"
                  />
                )}
                <path
                  d={`M${points}`}
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {last && (
                  <circle cx={x(values.length - 1)} cy={y(values[values.length - 1])} r="2.5" fill="currentColor" />
                )}
              </>
            )}
      </svg>
    </span>
  );
}
