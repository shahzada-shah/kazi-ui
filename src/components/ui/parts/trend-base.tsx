"use client";

import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { fact, line } from "./button-parts";
import { dress } from "./dress";
import { AlarmMark, limitPriority, limitState, limitTone, limitWords, type Limits, type LimitState } from "./limits";
import { clockIn, usePlotCursor } from "./plot-cursor";

export type TrendPoint = {
  /** When, in milliseconds, as from `Date.now()`. */
  at: number;
  /** The reading. `null` leaves a gap. */
  value: number | null;
};
export type TrendBaseProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** The readings, oldest first. */
    points?: readonly TrendPoint[];
    /** What it measures. */
    label?: string;
    /** What it is counted in, such as `°C`. */
    unit?: string;
    /** Where it stops being normal. The line changes color past them. */
    limits?: Limits;
    /** From where to where it is normal. */
    normal?: readonly [number, number];
    /** The least and the most the plot shows. Left out, it fits the readings and the limits. */
    range?: readonly [number, number];
    /** How high the plot is, in pixels. */
    height?: number;
    /** Writes a number. */
    format?: (value: number) => string;
    /** Writes a moment. */
    formatTime?: (at: number) => string;
    /** The time zone of the times. */
    timeZone?: string;
    /** The language of the times. */
    locale?: string;
    /** What the states are called. */
    words?: Partial<Record<LimitState, string>>;
  };

const NONE: readonly TrendPoint[] = [];
const FREE: Limits = {};
const plain = (value: number) => value.toLocaleString("en-US", { maximumFractionDigits: 1 });
export type TrendPlot = { x: (at: number) => number; y: (value: number) => number };

/** The path through readings. A reading that is missing leaves a gap. */
export const trendPath = (points: readonly TrendPoint[], { x, y }: TrendPlot) => {
  let drawn = false;
  return points
    .map(({ at, value }) => {
      if (value === null) {
        drawn = false;
        return "";
      }
      const start = drawn ? "L" : "M";
      drawn = true;
      return `${start}${x(at).toFixed(2)} ${y(value).toFixed(2)}`;
    })
    .join("");
};

export function TrendBase({
  points = NONE,
  label = "Trend",
  unit = "",
  limits = FREE,
  normal,
  range,
  height = 96,
  format = plain,
  formatTime,
  timeZone = "UTC",
  locale = "en-US",
  words,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  also,
  under,
  over,
  foot,
  tell,
  ...props
}: TrendBaseProps & {
  /** Other numbers the plot has to have room for. */
  also?: readonly number[];
  /** Drawn behind the line, and on top of the plot. */
  under?: (plot: TrendPlot) => ReactNode;
  over?: (part: (at: number) => number) => ReactNode;
  foot?: ReactNode;
  /** What else is true at a moment. */
  tell?: (at: number) => string | undefined;
}) {
  const id = useId();
  const time = formatTime ?? clockIn(locale, timeZone);
  const from = points[0]?.at ?? 0;
  const to = points[points.length - 1]?.at ?? 1;
  const cursor = usePlotCursor(
    from,
    to,
    points.map(({ at }) => at),
  );
  const names = { ...limitWords, ...words };
  const values = points.flatMap(({ value }) => (value === null ? [] : [value]));
  const all = [
    ...values,
    ...Object.values(limits).filter((each) => each !== undefined),
    ...(normal ?? []),
    ...(also ?? []),
  ];
  const [least, most] = all.length ? [Math.min(...all), Math.max(...all)] : [0, 1];
  const room = (most - least || Math.abs(most) || 1) * 0.08;
  const [low, high] = range ?? [least - room, most + room];
  const y = (value: number) => (1 - (value - low) / (high - low || 1)) * 100;
  const plot: TrendPlot = { x: (at) => ((at - from) / (to - from || 1)) * 100, y };
  const path = trendPath(points, plot);
  const shown = (cursor.at !== null && points.find(({ at }) => at === cursor.at)) || points[points.length - 1];
  const state = limitState(shown?.value, limits);
  const priority = limitPriority(state);
  const write = (value: number) => `${format(value)}${unit && ` ${unit}`}`;
  const said = shown
    ? [
        time(shown.at),
        state === "none" ? names.none : write(shown.value!),
        state !== "normal" && state !== "none" && names[state],
        tell?.(shown.at),
      ]
        .filter(Boolean)
        .join(", ")
    : "No readings yet";
  const lines = (Object.entries(limits) as [LimitState, number | undefined][]).flatMap(([name, at]) =>
    at === undefined || at < low || at > high ? [] : [{ name, at }],
  );
  // The part of the line past a limit takes the color of that limit.
  const zones = (
    [
      ["high", limits.high, limits.highHigh ?? Infinity],
      ["highHigh", limits.highHigh, Infinity],
      ["low", limits.lowLow ?? -Infinity, limits.low],
      ["lowLow", -Infinity, limits.lowLow],
    ] as const
  ).flatMap(([name, start, end]) => {
    if (start === undefined || end === undefined || start > high || end < low) return [];
    const top = y(Math.min(high, end));
    return [{ name, top, tall: y(Math.max(low, start)) - top }];
  });
  return (
    <div
      {...props}
      {...dress({ accent, theme, motion, corners, className, style }, "w-full min-w-0 text-start text-sm")}
    >
      <div aria-hidden className="flex items-baseline gap-3">
        <span className="min-w-0 flex-1 truncate font-medium">{label}</span>
        <span className={cn("flex items-center gap-1.5 self-center text-[0.8125rem]", limitTone[state])}>
          {priority && <AlarmMark priority={priority} className="size-3" />}
          {(priority || (state === "none" && shown)) && names[state]}
        </span>
        <span className="flex items-baseline gap-1">
          <span className={cn("text-lg leading-none font-medium tracking-[-0.02em] tabular-nums", limitTone[state])}>
            {shown?.value === null || !shown ? "–" : format(shown.value)}
          </span>
          {unit && <span className={cn("text-(--btn-muted)", fact)}>{unit}</span>}
        </span>
      </div>
      <div
        {...cursor.plot}
        aria-label={label}
        aria-valuetext={said}
        dir="ltr"
        className={cn("relative mt-3 cursor-crosshair touch-pan-y rounded-[2px]", line)}
        style={{ height }}
      >
        <svg
          aria-hidden
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          fill="none"
          className="absolute inset-0 size-full overflow-visible"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <defs>
            {zones.map(({ name, top, tall }) => (
              <clipPath key={name} id={`${id}${name}`}>
                <rect x="-2" y={top} width="104" height={Math.max(0, tall)} />
              </clipPath>
            ))}
          </defs>
          {normal && (
            <rect
              x="0"
              y={y(Math.min(high, normal[1]))}
              width="100"
              height={Math.max(0, y(Math.max(low, normal[0])) - y(Math.min(high, normal[1])))}
              className="fill-(--btn-soft)"
            />
          )}
          {under?.(plot)}
          {lines.map(({ name, at }) => (
            <path
              key={name}
              d={`M0 ${y(at)}H100`}
              strokeWidth="1"
              strokeDasharray={/High|Low/.test(name) ? undefined : "4 4"}
              vectorEffect="non-scaling-stroke"
              className="stroke-(--btn-faint)"
            />
          ))}
          <path
            d={path}
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
            className="kazi-draw stroke-(--btn-live)"
          />
          {zones.map(({ name }) => (
            <path
              key={name}
              d={path}
              clipPath={`url(#${id}${name})`}
              strokeWidth="2.5"
              vectorEffect="non-scaling-stroke"
              stroke="currentColor"
              className={limitTone[name]}
            />
          ))}
        </svg>
        {over?.((at) => plot.x(at))}
        {shown && (
          <>
            {cursor.at !== null && (
              <span
                aria-hidden
                className="pointer-events-none absolute inset-y-0 w-px bg-(--btn-faint)"
                style={{ left: `${plot.x(shown.at)}%` }}
              />
            )}
            {shown.value !== null && (
              <span
                aria-hidden
                className={cn(
                  "pointer-events-none absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-(--btn-panel) bg-current",
                  limitTone[state],
                )}
                style={{ left: `${plot.x(shown.at)}%`, top: `${y(shown.value)}%` }}
              />
            )}
          </>
        )}
      </div>
      <div aria-hidden className={cn("mt-2 flex min-h-4 justify-between gap-3 text-(--btn-muted)", fact)}>
        {shown && cursor.at !== null ? (
          <span className="truncate text-(--btn-text)">
            {[time(shown.at), tell?.(shown.at)].filter(Boolean).join(", ")}
          </span>
        ) : points.length ? (
          <>
            <span>{time(from)}</span>
            <span>{time(to)}</span>
          </>
        ) : (
          <span>No readings yet</span>
        )}
      </div>
      {foot}
    </div>
  );
}
