"use client";

import type { ComponentProps } from "react";
import { useNow } from "@/hooks/use-now";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { fact, line } from "./parts/button-parts";
import { dress } from "./parts/dress";
import { Tooltip } from "./tooltip";

export type TimestampProps = Omit<ComponentProps<"time">, "children" | "dateTime"> &
  Look & {
    /** When: a date, a text such as `2027-05-04T09:40:00Z`, a day such as `2027-05-04`, or milliseconds. */
    value?: Date | string | number;
    /** How long ago, the date itself, or the first for a week and then the second. */
    format?: "relative" | "absolute" | "auto";
    /** Moves on while people look at it. */
    live?: boolean;
    /** Shows the exact time in a note. Without it, only screen readers and copies have it. */
    note?: boolean;
    /** How a date is written, by language. */
    locale?: string;
    /** The time zone the date is in, such as `Africa/Nairobi`. Left out, it is the one of the reader. */
    timeZone?: string;
    /** How much of the date is written. */
    detail?: "date" | "time" | "both";
  };

const steps: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 31557600000],
  ["month", 2629800000],
  ["week", 604800000],
  ["day", 86400000],
  ["hour", 3600000],
  ["minute", 60000],
  ["second", 1000],
];

/** How long until or since, such as "3 minutes ago". */
function since(at: number, now: number, locale: string) {
  const away = at - now;
  const words = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  const [unit, size] = steps.find(([, each]) => Math.abs(away) >= each) ?? steps[6];
  if (unit === "second" && Math.abs(away) < 10000) return words.format(0, "second");
  return words.format(Math.trunc(away / size), unit);
}

/** A moment, in words people read quickly, and exact for everyone who needs it. */
export function Timestamp({
  value,
  format = "auto",
  live = false,
  note = true,
  locale = "en-US",
  timeZone,
  detail = "both",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: TimestampProps) {
  const now = useNow(live ? 10000 : 0);
  const date = value === undefined ? null : new Date(value);
  const looks = { accent, theme, motion, corners };
  const shape = dress({ ...looks, className, style }, "whitespace-nowrap", fact);
  if (!date || Number.isNaN(date.getTime())) return <span {...shape}>–</span>;
  const at = date.getTime();
  // The server does not know where the reader is, so it writes the time everywhere has in common.
  // A day without a time is the same day everywhere.
  const day = typeof value === "string" && /^\d{4}-\d\d-\d\d$/.test(value);
  const zone = day ? "UTC" : (timeZone ?? (now === null ? "UTC" : undefined));
  const parts: Intl.DateTimeFormatOptions = {
    ...(detail !== "time" && { year: "numeric", month: "short", day: "numeric" }),
    ...(detail !== "date" && !day && { hour: "numeric", minute: "2-digit" }),
    timeZone: zone,
  };
  const written = new Intl.DateTimeFormat(locale, parts).format(date);
  const near = now !== null && Math.abs(at - now) < 604800000;
  const text =
    now !== null && (format === "relative" || (format === "auto" && near)) ? since(at, now, locale) : written;
  const exact = new Intl.DateTimeFormat(locale, {
    dateStyle: "full",
    ...(!day && { timeStyle: "long" }),
    timeZone: zone,
  }).format(date);
  const time = (
    <time
      {...props}
      {...shape}
      className={cn(shape.className, note && cn("rounded-[min(0.25rem,var(--btn-corner))]", line))}
      dateTime={date.toISOString()}
      tabIndex={note ? (props.tabIndex ?? 0) : props.tabIndex}
    >
      {text}
    </time>
  );
  return note ? (
    <Tooltip {...looks} text={exact}>
      {time}
    </Tooltip>
  ) : (
    time
  );
}
