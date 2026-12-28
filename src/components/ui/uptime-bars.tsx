"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { rove } from "@/lib/rove";
import { formatDay } from "./calendar-dates";
import { fact, lineInside } from "./parts/button-parts";
import { dress } from "./parts/dress";

export type UptimeDay = {
  /** The day, as `"2026-06-24"`, or any words. */
  day: string;
  status: "up" | "partial" | "down" | "unknown";
  /** What happened, in a few words. */
  note?: string;
};

export type UptimeBarsProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** The days, oldest first. */
    days?: readonly UptimeDay[];
    /** What is watched. */
    label?: string;
    /** The figure across from its name, such as `99.98%`. Left out, it counts the days without trouble. */
    figure?: ReactNode;
    /** What the four states are called. */
    words?: Partial<Record<UptimeDay["status"], string>>;
    /** How high the bars are, in pixels. */
    height?: number;
    /** The language of the dates. */
    locale?: string;
  };

const NONE: readonly UptimeDay[] = [];
const said = { up: "No trouble", partial: "Some trouble", down: "Down", unknown: "No data" };
// The height says it too, so nobody needs the color.
const bars = {
  up: "h-full bg-(--btn-green)",
  partial: "h-3/5 bg-(--btn-faint)",
  down: "h-3/10 bg-(--btn-red)",
  unknown: "h-full border border-dashed border-(--btn-line)",
};

export function UptimeBars({
  days = NONE,
  label = "Service",
  figure,
  words,
  height = 32,
  locale = "en-US",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: UptimeBarsProps) {
  const [at, setAt] = useState<number | null>(null);
  const [stop, setStop] = useState<number | null>(null);
  const names = { ...said, ...words };
  const date = (day: string) =>
    /^\d{4}-\d\d-\d\d$/.test(day) ? formatDay(day, locale, { month: "short", day: "numeric" }) : day;
  const say = ({ day, status, note }: UptimeDay) => `${date(day)}: ${names[status]}${note ? `, ${note}` : ""}`;
  const known = days.filter(({ status }) => status !== "unknown");
  const good = known.filter(({ status }) => status === "up").length;
  const now = at === null ? undefined : days[at];
  return (
    <div
      {...props}
      {...dress({ accent, theme, motion, corners, className, style }, "w-full min-w-0 text-start text-sm")}
    >
      <div className="mb-2.5 flex items-baseline justify-between gap-4">
        <span className="min-w-0 truncate font-medium">{label}</span>
        <span className={cn("shrink-0 text-(--btn-muted)", fact)}>
          {figure ?? (known.length ? `${good} of ${known.length} days without trouble` : names.unknown)}
        </span>
      </div>
      <ul
        role="list"
        aria-label={`${label}, day by day`}
        onKeyDown={(event) => rove(event)}
        onPointerLeave={() => setAt(null)}
        onBlur={() => setAt(null)}
        className="m-0 flex list-none items-end gap-px p-0 @container sm:gap-0.5"
        style={{ height }}
      >
        {days.map((day, index) => (
          <li key={index} className="h-full min-w-0 flex-1">
            <button
              type="button"
              data-item=""
              aria-label={say(day)}
              tabIndex={(stop ?? days.length - 1) === index ? 0 : -1}
              onPointerEnter={() => setAt(index)}
              onFocus={() => {
                setAt(index);
                setStop(index);
              }}
              className={cn(
                "flex size-full cursor-default items-end rounded-[min(0.125rem,var(--btn-corner))] transition-opacity duration-150",
                at !== null && at !== index && "opacity-40",
                lineInside,
              )}
            >
              <span className={cn("block w-full rounded-[min(0.125rem,var(--btn-corner))]", bars[day.status])} />
            </button>
          </li>
        ))}
      </ul>
      <div aria-hidden className="mt-2 flex min-h-5 justify-between gap-4 text-[0.8125rem] text-(--btn-muted)">
        {now ? (
          <span className="min-w-0 truncate text-(--btn-text)">{say(now)}</span>
        ) : (
          days.length > 0 && (
            <>
              <span className={fact}>{date(days[0].day)}</span>
              <span className={fact}>{date(days[days.length - 1].day)}</span>
            </>
          )
        )}
      </div>
    </div>
  );
}
