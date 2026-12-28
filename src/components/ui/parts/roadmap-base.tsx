"use client";

import { onScreen } from "@/lib/on-screen";
import type { ComponentProps, KeyboardEvent, ReactNode } from "react";
import { useToday } from "@/hooks/use-today";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import {
  addDays,
  countDays,
  firstWeekday,
  formatDay,
  monthEnd,
  monthStart,
  saySpan,
  weekStartOf,
} from "../calendar-dates";
import { fact, lineInside } from "./button-parts";
import { dress, panel } from "./dress";

export type RoadmapItem = {
  id: string;
  title: string;
  /** Its first and last day, as `"2026-06-24"`. */
  start: string;
  end: string;
  /** Who does it, or what it is part of. */
  detail?: ReactNode;
  /** Under way, planned, or not certain yet. */
  look?: "solid" | "soft" | "outline";
};

export type RoadmapBaseProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** The work, with the day it starts and the day it ends. */
    items?: readonly RoadmapItem[];
    /** What the columns are. */
    scale?: "week" | "month";
    /** The first and the last day it shows. Left out, it shows all items. */
    from?: string;
    /** The last day it shows. */
    to?: string;
    /** What it shows, for screen readers. */
    label?: string;
    /** What stands over the names. */
    heading?: ReactNode;
    /** Runs when someone presses an item. */
    onItemPress?: (item: RoadmapItem) => void;
    /** Leaves out the line for today. */
    hideToday?: boolean;
    /** Shown without items. */
    empty?: ReactNode;
    /** The language of the dates. */
    locale?: string;
  };

export type RoadmapColumn = { key: string; name: string; days: number };
/** The columns between two days, and how wide each is, in rem. */
export type RoadmapScale = {
  start: (day: string, locale: string) => string;
  end: (day: string, locale: string) => string;
  name: (day: string, locale: string) => string;
  wide: number;
};

export const scales: Record<"week" | "month", RoadmapScale> = {
  week: {
    start: (day, locale) => weekStartOf(day, firstWeekday(locale)),
    end: (day, locale) => addDays(weekStartOf(day, firstWeekday(locale)), 6),
    name: (day, locale) => formatDay(day, locale, { month: "short", day: "numeric" }),
    wide: 5,
  },
  month: {
    start: monthStart,
    end: monthEnd,
    name: (day, locale) => formatDay(day, locale, { month: "short" }),
    wide: 7,
  },
};

const NONE: readonly RoadmapItem[] = [];
const fills = {
  solid: "bg-(--btn-live)",
  soft: "border border-(--btn-line) [background:linear-gradient(var(--btn-soft-hover),var(--btn-soft-hover)),var(--btn-panel)]",
  outline: "border border-dashed border-(--btn-faint) bg-(--btn-panel)",
};

export type RoadmapParts = {
  scale?: RoadmapScale;
  /** Adds to a bar. It gets the days it covers. */
  bar?: (item: RoadmapItem, days: number) => ComponentProps<"span">;
  /** Hears a key on an item. */
  onItemKey?: (event: KeyboardEvent<HTMLElement>, item: RoadmapItem) => void;
  /** Makes each name a button, also without `onItemPress`. */
  live?: boolean;
  describedBy?: string;
};

export function RoadmapBase({
  items = NONE,
  scale = "month",
  from,
  to,
  label = "Roadmap",
  heading = "Work",
  onItemPress,
  hideToday = false,
  empty = "Nothing planned yet",
  locale = "en-US",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  parts,
  ...props
}: RoadmapBaseProps & { parts?: RoadmapParts }) {
  const today = useToday();
  const unit = parts?.scale ?? scales[scale];
  const first = from ?? items.map(({ start }) => start).sort()[0] ?? today;
  const last =
    to ??
    items
      .map(({ end }) => end)
      .sort()
      .at(-1) ??
    today;
  const frame = dress(
    { accent, theme, motion, corners, className, style },
    panel,
    "relative w-full min-w-0 overflow-clip text-start text-sm",
  );
  if (!items.length || !first || !last)
    return (
      <div {...props} {...frame}>
        <p className="grid min-h-28 place-items-center px-4 text-center text-(--btn-muted)">{empty}</p>
      </div>
    );

  const columns: RoadmapColumn[] = [];
  for (
    let day = unit.start(first, locale);
    day <= last && columns.length < 400;
    day = addDays(unit.end(day, locale), 1)
  )
    columns.push({ key: day, name: unit.name(day, locale), days: countDays(day, unit.end(day, locale)) });
  const begin = columns[0]?.key ?? first;
  const days = Math.max(
    1,
    columns.reduce((sum, column) => sum + column.days, 0),
  );
  const at = (day: string) => ((countDays(begin, day) - 1) / days) * 100;
  const now = !hideToday && today >= begin && at(today) < 100 ? at(today) + 50 / days : null;
  const lines = columns
    .slice(1)
    .map(({ key }) => (
      <span
        key={key}
        aria-hidden
        className="absolute inset-y-0 w-px bg-(--btn-line)"
        style={{ insetInlineStart: `${at(key)}%` }}
      />
    ));
  const track = { minWidth: `${columns.length * unit.wide}rem` };
  return (
    <div {...props} {...frame}>
      <div
        role="region"
        tabIndex={0}
        aria-label={label}
        className={cn("overflow-x-auto overscroll-x-contain [contain:inline-size] [scrollbar-width:thin]", lineInside)}
      >
        <div className="grid w-max min-w-full grid-cols-[8.5rem_minmax(0,1fr)] @container sm:grid-cols-[13rem_minmax(0,1fr)]">
          <div
            aria-hidden
            className="sticky start-0 z-3 flex h-9 items-center border-e border-b border-(--btn-line) bg-(--btn-panel) px-4 text-[0.8125rem] text-(--btn-muted)"
          >
            {heading}
          </div>
          <div aria-hidden className="relative flex h-9 border-b border-(--btn-line)" style={track}>
            {columns.map((column) => (
              <span
                key={column.key}
                className={cn(
                  "flex min-w-0 items-center overflow-hidden border-(--btn-line) px-2 whitespace-nowrap text-(--btn-muted) not-first:border-s",
                  fact,
                )}
                style={{ width: `${(column.days / days) * 100}%` }}
              >
                {column.name}
              </span>
            ))}
          </div>
          <ul ref={onScreen} role="list" className="kazi-list col-span-full m-0 grid list-none grid-cols-subgrid p-0">
            {items.map((item) => {
              const span = saySpan({ from: item.start, to: item.end }, locale, false);
              const [left, right] = [Math.max(0, at(item.start)), Math.min(100, at(addDays(item.end, 1)))];
              const added = parts?.bar?.(item, days);
              const text = (
                <>
                  <span className="block truncate font-medium">{item.title}</span>
                  <span className={cn("block truncate text-(--btn-muted)", fact)}>{span}</span>
                </>
              );
              return (
                <li
                  key={item.id}
                  className="col-span-full grid grid-cols-subgrid not-first:border-t not-first:border-(--btn-line)"
                >
                  <div className="sticky start-0 z-2 border-e border-(--btn-line) bg-(--btn-panel)">
                    {onItemPress || parts?.live ? (
                      <button
                        type="button"
                        data-road={item.id}
                        aria-describedby={parts?.describedBy}
                        onClick={() => onItemPress?.(item)}
                        onKeyDown={(event) => parts?.onItemKey?.(event, item)}
                        className={cn(
                          "block size-full cursor-pointer px-4 py-2.5 text-start transition-colors duration-150 hover:bg-(--btn-soft)",
                          lineInside,
                        )}
                      >
                        {text}
                      </button>
                    ) : (
                      <div className="px-4 py-2.5">{text}</div>
                    )}
                  </div>
                  <div className="relative" style={track}>
                    {lines}
                    {right > 0 && left < 100 && (
                      <span
                        {...added}
                        aria-hidden
                        onClick={() => onItemPress?.(item)}
                        className={cn(
                          "absolute top-1/2 flex h-7 -translate-y-1/2 items-center rounded-[min(0.375rem,var(--btn-corner))]",
                          fills[item.look ?? "soft"],
                          onItemPress && "cursor-pointer",
                          added?.className,
                        )}
                        style={{
                          insetInlineStart: `${left}%`,
                          width: `${Math.max(0.4, right - left)}%`,
                          ...added?.style,
                        }}
                      >
                        {added?.children}
                        {item.detail && (
                          <span
                            className={cn(
                              "pointer-events-none min-w-0 truncate px-2.5 text-[0.8125rem]",
                              item.look === "solid" ? "text-(--btn-live-on)" : "text-(--btn-text)",
                            )}
                          >
                            {item.detail}
                          </span>
                        )}
                      </span>
                    )}
                    {now !== null && (
                      <span
                        aria-hidden
                        className="pointer-events-none absolute inset-y-0 z-1 w-px bg-(--btn-text)"
                        style={{ insetInlineStart: `${now}%` }}
                      />
                    )}
                  </div>
                  {item.detail && <span className="sr-only">{item.detail}</span>}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
