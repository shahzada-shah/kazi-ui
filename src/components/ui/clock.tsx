"use client";

import { onScreen } from "@/lib/on-screen";
import type { ComponentProps } from "react";
import { useNow } from "@/hooks/use-now";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { fact } from "./parts/button-parts";
import { halfDays } from "./parts/day-time";
import { dress } from "./parts/dress";

export type ClockCity = { /** What people call it. */ label: string; /** Such as `Africa/Nairobi`. */ zone: string };
export type ClockProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** With numbers, or with hands. */
    variant?: "digital" | "analog";
    /** Where it is, such as `Africa/Nairobi`. Left out, it is where people are. */
    zone?: string;
    /** What stands under it, such as the city. */
    label?: string;
    /** Shows how far it is from the world time, such as `UTC+3`. */
    offset?: boolean;
    /** Shows the seconds. */
    seconds?: boolean;
    /** Twelve hours, or twenty-four. Left out, the language decides. */
    hours?: 12 | 24;
    /** Other places, one row each. They say how many hours lie between. */
    cities?: readonly ClockCity[];
    /** How large it is. */
    size?: "small" | "medium" | "large";
    /** Stops it at this time, in milliseconds. */
    now?: number;
    /** The language it is written in. */
    locale?: string;
  };

const NONE: readonly ClockCity[] = [];
const numbers = { small: "text-[1.25rem]", medium: "text-[2rem]", large: "text-[3.5rem]" };
const faces = { small: "size-16", medium: "size-28", large: "size-44" };

/** The numbers on the wall at one place. */
function read(at: number, zone: string | undefined) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone: zone,
      hourCycle: "h23",
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
    })
      .formatToParts(at)
      .map(({ type, value }) => [type, Number(value)]),
  );
  // As if it were world time, so two places can be compared.
  const wall = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
  return { ...parts, wall, away: Math.round((wall - Math.floor(at / 1000) * 1000) / 60000) } as {
    hour: number;
    minute: number;
    second: number;
    wall: number;
    away: number;
  };
}
const span = (minutes: number) =>
  `${minutes < 0 ? "−" : "+"}${Math.floor(Math.abs(minutes) / 60)}${minutes % 60 ? `:${String(Math.abs(minutes) % 60).padStart(2, "0")}` : ""}`;

function Face({ at, seconds, className }: { at: ReturnType<typeof read> | null; seconds: boolean; className: string }) {
  const [hour, minute, second] = at
    ? [(at.hour % 12) * 30 + at.minute / 2, at.minute * 6 + at.second / 10, at.second * 6]
    : [300, 60, 0];
  const hand = (angle: number, long: number, wide: number, color = "currentColor") => (
    <line
      x1="50"
      y1={wide < 1.5 ? 58 : 50}
      x2="50"
      y2={50 - long}
      stroke={color}
      strokeWidth={wide}
      strokeLinecap="round"
      transform={`rotate(${angle} 50 50)`}
    />
  );
  return (
    <svg aria-hidden viewBox="0 0 100 100" className={cn("text-(--btn-tone)", className, !at && "opacity-40")}>
      <circle
        cx="50"
        cy="50"
        r="49"
        fill="var(--btn-panel)"
        stroke="var(--btn-line)"
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
      />
      {Array.from({ length: 12 }, (_, index) => (
        <line
          key={index}
          x1="50"
          y1="6"
          x2="50"
          y2={index % 3 ? 9 : 13}
          stroke={index % 3 ? "var(--btn-faint)" : "var(--btn-muted)"}
          strokeWidth="1.5"
          strokeLinecap="round"
          transform={`rotate(${index * 30} 50 50)`}
        />
      ))}
      {hand(hour, 24, 3.5)}
      {hand(minute, 36, 2.5)}
      {seconds && at && hand(second, 38, 1, "var(--btn-muted)")}
      <circle cx="50" cy="50" r="2.75" fill="currentColor" />
    </svg>
  );
}

export function Clock({
  variant = "digital",
  zone,
  label,
  offset = false,
  seconds = false,
  hours,
  cities = NONE,
  size = "medium",
  now,
  locale = "en-US",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: ClockProps) {
  const live = useNow(now === undefined ? 1000 : 0);
  // On the server nobody knows the time, so it starts with dashes of the same width.
  const at = now ?? live;
  const halves = hours ? hours === 12 : halfDays(locale);
  const here = at === null ? null : read(at, zone);
  const tell = (place: string | undefined, exact: boolean) =>
    new Intl.DateTimeFormat(locale, {
      timeZone: place,
      hour: "numeric",
      minute: "2-digit",
      ...(exact ? { second: "2-digit" } : {}),
      hourCycle: halves ? "h12" : "h23",
    }).formatToParts(at!);
  const written = (place: string | undefined, exact: boolean) =>
    at === null
      ? `--:--${exact ? ":--" : ""}`
      : tell(place, exact).map(({ type, value }, index) =>
          type === "dayPeriod" ? (
            <span key={index} className="text-[max(0.5em,0.75rem)] tracking-normal text-(--btn-muted)">
              {value}
            </span>
          ) : type === "literal" && !value.trim() ? (
            <span key={index} className="text-[0.5em]">
              {" "}
            </span>
          ) : (
            value
          ),
        );
  const under = [label, offset && here && `UTC${here.away ? span(here.away) : ""}`].filter(Boolean).join(", ");
  const spoken =
    at === null
      ? undefined
      : `${label ? `${label}: ` : ""}${tell(zone, false)
          .map(({ value }) => value)
          .join("")}`;
  return (
    <div
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "inline-grid min-w-0 gap-3 text-start text-sm",
        cities.length > 0 && "w-full",
      )}
    >
      <div className={cn("grid gap-1.5", variant === "analog" && "justify-items-center text-center")}>
        {variant === "analog" ? (
          <time dateTime={at === null ? undefined : new Date(at).toISOString()} className="block">
            <Face at={here} seconds={seconds} className={faces[size]} />
            <span className="sr-only">{spoken}</span>
          </time>
        ) : (
          <time
            dateTime={at === null ? undefined : new Date(at).toISOString()}
            className={cn(
              "block font-mono leading-none font-medium tracking-[-0.04em] whitespace-nowrap tabular-nums",
              numbers[size],
              at === null && "text-(--btn-muted)",
            )}
          >
            {written(zone, seconds)}
          </time>
        )}
        {under && <span className="text-[0.8125rem] text-(--btn-muted)">{under}</span>}
      </div>
      {cities.length > 0 && (
        <ul ref={onScreen} role="list" className="kazi-list m-0 list-none border-t border-(--btn-line) p-0">
          {cities.map((city) => {
            const there = at === null ? null : read(at, city.zone);
            const between = there && here ? there.away - here.away : 0;
            const days = there && here ? Math.floor(there.wall / 86400000) - Math.floor(here.wall / 86400000) : 0;
            return (
              <li
                key={city.zone + city.label}
                className="flex items-center gap-3 border-b border-(--btn-line) py-2 last:border-b-0"
              >
                {variant === "analog" && <Face at={there} seconds={false} className="size-8 shrink-0" />}
                <span className="min-w-0 flex-1 leading-snug">
                  <span className="block truncate font-medium">{city.label}</span>
                  <span className="block text-[0.8125rem] text-(--btn-muted) tabular-nums">
                    {[
                      days ? (days > 0 ? "Tomorrow" : "Yesterday") : "Today",
                      between ? `${span(between)} h` : "same time",
                    ].join(", ")}
                  </span>
                </span>
                <time className={cn("text-[1rem]", fact, "text-[1rem]")}>{written(city.zone, false)}</time>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
