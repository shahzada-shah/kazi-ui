"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import type { ButtonSize } from "./button-props";
import { ArrowDownIcon, ArrowUpIcon, MinusIcon } from "./signs";
import { dress, panel } from "./dress";

export type StatBaseProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** What is counted. */
    label?: ReactNode;
    /** The number, or a word. */
    value?: ReactNode;
    /** What it is counted in, such as `ms`. */
    unit?: ReactNode;
    /** A small picture beside the label. */
    icon?: ReactNode;
    /** How it changed, as people read it, such as `+4%`. A sign at the start picks the arrow. */
    change?: string;
    /** What it is compared with, such as `since May`. */
    since?: ReactNode;
    /** Whether the change is good news. Left out, it has no color. */
    good?: boolean;
    /** How large it is. */
    size?: ButtonSize;
    /** Without anything around it, or in a card. */
    variant?: "plain" | "card";
  };

const sizes = {
  small: "text-[0.8125rem] [--figure:1.25rem]",
  medium: "text-sm [--figure:2rem]",
  large: "text-base [--figure:2.75rem]",
};

export function StatBase({
  label = "Total",
  value = "–",
  unit,
  icon,
  change,
  since,
  good,
  size = "medium",
  variant = "plain",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  side,
  foot,
  ...props
}: StatBaseProps & {
  /** Stands beside the number. */
  side?: ReactNode;
  /** Stands under everything. */
  foot?: ReactNode;
}) {
  const way = change === undefined ? null : /^\s*[-−–]/.test(change) ? "down" : /^\s*\+/.test(change) ? "up" : "same";
  const Arrow = way === "down" ? ArrowDownIcon : way === "up" ? ArrowUpIcon : MinusIcon;
  return (
    <div
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "w-full min-w-0 text-start",
        sizes[size],
        variant === "card" && cn(panel, "p-4"),
      )}
    >
      <dl className="m-0">
        <dt className="flex items-center gap-2 leading-5 text-(--btn-muted) [&_svg]:size-4">
          {icon && (
            <span aria-hidden className="flex">
              {icon}
            </span>
          )}
          {label}
        </dt>
        <dd className="m-0 mt-2 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
          <span className="flex min-w-0 items-baseline gap-1.5">
            <span className="text-(length:--figure) leading-none font-medium tracking-[-0.025em] tabular-nums">
              {value}
            </span>
            {unit && <span className="text-(--btn-muted)">{unit}</span>}
          </span>
          {side}
        </dd>
        {(change || since) && (
          <dd className="m-0 mt-2.5 flex flex-wrap items-center gap-x-1.5 leading-5 text-(--btn-muted)">
            {change && (
              <span
                className={cn(
                  "inline-flex items-center gap-1 font-medium tabular-nums [&_svg]:size-3.5",
                  good === undefined ? "text-(--btn-text)" : good ? "text-(--btn-green)" : "text-(--btn-red)",
                )}
              >
                <Arrow aria-hidden />
                {change}
              </span>
            )}
            {since}
          </dd>
        )}
      </dl>
      {foot}
    </div>
  );
}
