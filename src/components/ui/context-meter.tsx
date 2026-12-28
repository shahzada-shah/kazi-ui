"use client";

import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { fact, useStill } from "./parts/button-parts";
import { dress } from "./parts/dress";

export type ContextMeterProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** How much is used. */
    used?: number;
    /** How much there is. */
    total?: number;
    /** What is measured. */
    label?: string;
    /** A line, or a small ring to put in a row of buttons. */
    shape?: "line" | "ring";
    /** From how full it says so, from 0 to 1. */
    warnAt?: number;
    /** What it says then. */
    warning?: string;
    /** Writes the amount. */
    format?: (used: number, total: number) => string;
  };

const short = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

export function ContextMeter({
  used = 0,
  total = 200_000,
  label = "Context",
  shape = "line",
  warnAt = 0.8,
  warning = "Almost full",
  format = (part, all) => `${short.format(part)} of ${short.format(all)}`,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: ContextMeterProps) {
  const still = useStill(motion);
  const part = total > 0 ? Math.min(1, Math.max(0, used / total)) : 0;
  const full = part >= warnAt;
  const text = format(used, total);
  const meter = {
    role: "meter",
    "aria-label": label,
    "aria-valuemin": 0,
    "aria-valuemax": total,
    "aria-valuenow": Math.min(used, total),
    "aria-valuetext": `${text}${full ? `, ${warning}` : ""}`,
  } as const;
  const amount = <span className={cn("shrink-0 text-(--btn-muted)", fact)}>{text}</span>;
  const warn = full && <span className="shrink-0 text-[0.75rem] font-medium">{warning}</span>;
  if (shape === "ring")
    return (
      <div
        {...props}
        {...dress({ accent, theme, motion, corners, className, style }, "inline-flex items-center gap-2 text-sm")}
      >
        <span {...meter} className="flex">
          <svg aria-hidden viewBox="0 0 16 16" className="size-4 -rotate-90 fill-none [stroke-width:2]">
            <circle cx="8" cy="8" r="6.5" className="stroke-(--btn-line)" />
            <circle
              cx="8"
              cy="8"
              r="6.5"
              pathLength={100}
              className={cn(
                "stroke-(--btn-live) [stroke-linecap:round]",
                !still && "transition-[stroke-dasharray] duration-600 ease-out",
              )}
              strokeDasharray={`${part * 100} 100`}
              opacity={part ? 1 : 0}
            />
          </svg>
        </span>
        {amount}
        {warn}
      </div>
    );
  return (
    <div
      {...props}
      {...dress({ accent, theme, motion, corners, className, style }, "w-full min-w-0 text-start text-sm")}
    >
      <div className="flex min-w-0 items-baseline gap-3 pb-2">
        <span className="min-w-0 flex-1 truncate font-medium">{label}</span>
        {warn}
        {amount}
      </div>
      <div {...meter} className="h-1 overflow-hidden rounded-full bg-(--btn-line)">
        <span
          className={cn(
            "block h-full rounded-full bg-(--btn-live)",
            !still && "transition-[width] duration-600 ease-[cubic-bezier(0.22,1,0.36,1)]",
          )}
          style={{ width: `${part * 100}%` }}
        />
      </div>
    </div>
  );
}
