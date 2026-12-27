"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import type { ButtonSize } from "./parts/button-props";
import { dress, toneText } from "./parts/dress";

export type TimelineItem = {
  /** What happened. */
  title: ReactNode;
  /** When, as people read it. */
  time?: ReactNode;
  /** The same for machines, such as `2026-06-24T09:30`. */
  dateTime?: string;
  /** More about it. */
  children?: ReactNode;
  /** Takes the place of the dot. */
  icon?: ReactNode;
  /** How it went. */
  tone?: "info" | "success" | "warning" | "danger";
};

export type TimelineProps = Omit<ComponentProps<"ol">, "children"> &
  Look & {
    /** What happened, in order. */
    items?: readonly TimelineItem[];
    /** Where the time stands: over the title, or in a column of its own before the line. */
    times?: "above" | "side";
    /** How large it is. */
    size?: ButtonSize;
    /** What it is about, for screen readers. */
    label?: string;
  };

const sizes = {
  small: "text-[0.8125rem] [--gap:1rem]",
  medium: "text-sm [--gap:1.5rem]",
  large: "text-[0.9375rem] [--gap:2rem]",
};

export function Timeline({
  items = [],
  times = "above",
  size = "medium",
  label,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: TimelineProps) {
  const side = times === "side";
  return (
    <ol
      role="list"
      aria-label={label}
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "grid w-full min-w-0 list-none text-start",
        side ? "grid-cols-[auto_auto_minmax(0,1fr)]" : "grid-cols-[auto_minmax(0,1fr)]",
        sizes[size],
      )}
    >
      {items.map(({ title, time, dateTime, children, icon, tone = "info" }, index) => {
        const last = index === items.length - 1;
        const when = time !== undefined && (
          <time
            dateTime={dateTime}
            className={cn(
              "block font-mono text-[0.75rem] leading-5 tracking-tight text-(--btn-muted) tabular-nums",
              side && "pe-4 text-end",
            )}
          >
            {time}
          </time>
        );
        return (
          <li key={index} className="col-span-full grid grid-cols-subgrid">
            {side && <span>{when}</span>}
            <span aria-hidden className="flex w-6 flex-col items-center">
              <span
                className={cn(
                  "flex h-5 shrink-0 items-center justify-center",
                  toneText[tone],
                  icon
                    ? "size-6 h-6 rounded-(--btn-corner) border border-(--btn-line) bg-(--btn-panel) [&_svg]:size-3.5"
                    : "",
                )}
              >
                {icon ?? (
                  <span
                    className={cn(
                      "size-2 rounded-full border border-current",
                      (index === 0 || tone !== "info") && "bg-current",
                    )}
                  />
                )}
              </span>
              {!last && <span className={cn("w-px flex-1 bg-(--btn-line)", icon && "my-1")} />}
            </span>
            <div className={cn("min-w-0 ps-3", !last && "pb-(--gap)")}>
              {!side && when}
              <p className="leading-5 font-medium text-pretty">{title}</p>
              {children && <div className="mt-1 leading-normal text-pretty text-(--btn-muted)">{children}</div>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
