"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { fact, useStill } from "./parts/button-parts";
import { dress } from "./parts/dress";

export type ScorePart = {
  /** What is judged. */
  label: string;
  /** How well it did, from 0 to 1. */
  value: number;
  /** How much it counts beside the others. */
  weight?: number;
  /** Why, in a line. */
  note?: ReactNode;
};
export type ScoreBreakdownProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** What the score is made of. */
    parts?: readonly ScorePart[];
    /** What it is the score of. */
    label?: string;
    /** The most it can be. */
    outOf?: number;
    /** Writes the score, and the points of a part. */
    format?: (value: number) => string;
    /** Only the bar and the score, without the list. */
    compact?: boolean;
  };

const NONE: readonly ScorePart[] = [];
const plain = (value: number) => value.toLocaleString("en-US", { maximumFractionDigits: 1 });

export function ScoreBreakdown({
  parts = NONE,
  label = "Score",
  outOf = 100,
  format = plain,
  compact = false,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: ScoreBreakdownProps) {
  const still = useStill(motion);
  const [near, setNear] = useState<number | null>(null);
  const all = parts.reduce((sum, { weight = 1 }) => sum + weight, 0) || 1;
  const kept = parts.map((part) => {
    const value = Math.min(1, Math.max(0, part.value));
    const most = ((part.weight ?? 1) / all) * outOf;
    return { ...part, value, most, points: value * most };
  });
  const total = kept.reduce((sum, { points }) => sum + points, 0);
  return (
    <div
      {...props}
      {...dress({ accent, theme, motion, corners, className, style }, "w-full min-w-0 text-start text-sm")}
    >
      <div className="flex items-baseline justify-between gap-4">
        <span className="font-medium">{label}</span>
        <span className="tabular-nums">
          <span className="text-2xl leading-none font-medium tracking-[-0.03em]">{format(total)}</span>
          <span className="text-(--btn-muted)">
            <span aria-hidden> / </span>
            <span className="sr-only"> out of </span>
            {format(outOf)}
          </span>
        </span>
      </div>
      {/* Each part is as wide as it counts, and as full as it did well. */}
      <div aria-hidden className="mt-3 flex h-2.5 gap-0.5" onPointerLeave={() => setNear(null)}>
        {kept.map((part, index) => (
          <span
            key={part.label}
            onPointerEnter={() => setNear(index)}
            className={cn(
              "overflow-hidden bg-(--btn-soft-hover) transition-opacity duration-150 first:rounded-s-[min(0.3125rem,var(--btn-corner))] last:rounded-e-[min(0.3125rem,var(--btn-corner))]",
              near !== null && near !== index && "opacity-35",
            )}
            style={{ flex: `${part.most} 1 0%` }}
          >
            <span
              className={cn(
                "block h-full bg-(--btn-live)",
                !still && "transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
              )}
              style={{ width: `${part.value * 100}%` }}
            />
          </span>
        ))}
      </div>
      <ul
        role="list"
        aria-label={`What ${label} is made of`}
        onPointerLeave={() => setNear(null)}
        className={cn("mt-3 mb-0 list-none p-0", compact && "sr-only")}
      >
        {kept.map((part, index) => (
          <li
            key={part.label}
            onPointerEnter={() => setNear(index)}
            className={cn(
              "flex items-baseline gap-4 border-t border-(--btn-line) py-2 transition-opacity duration-150 first:border-t-0",
              near !== null && near !== index && "opacity-50",
            )}
          >
            <span className="min-w-0 flex-1">
              <span className="block text-pretty">{part.label}</span>
              {part.note && <span className="block text-[0.8125rem] text-pretty text-(--btn-muted)">{part.note}</span>}
            </span>
            <span className={cn("shrink-0", fact, "text-[0.95em]")}>
              {format(part.points)}
              <span className="text-(--btn-muted)">
                <span aria-hidden> / </span>
                <span className="sr-only"> of </span>
                {format(part.most)}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
