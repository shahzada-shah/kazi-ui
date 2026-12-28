"use client";

import { useState, type ComponentProps, type KeyboardEvent, type ReactNode } from "react";
import { useToday } from "@/hooks/use-today";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { scaleOf, shrink } from "@/lib/scale";
import { addDays, countDays, dateOf, firstWeekday, formatDay, weekdayNames, weekStartOf } from "../calendar-dates";
import { fact, line } from "./button-parts";
import { dress } from "./dress";

export type HeatDay = {
  /** The day, as `"2026-06-24"`. */
  day: string;
  value: number;
};

export type HeatBaseProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** The days that have a value. The others count as none. */
    values?: readonly HeatDay[];
    /** The first and the last day it shows. Left out, it shows the last half year. */
    from?: string;
    /** The last day it shows. */
    to?: string;
    /** What it shows. */
    label?: string;
    /** Writes the value of a day, such as `12 visits`. */
    format?: (value: number) => string;
    /** The value with the darkest square. Left out, it is the largest one. */
    max?: number;
    /** How large the squares are, in pixels. */
    cell?: number;
    /** What stands at the ends of the legend. */
    legend?: readonly [less: string, more: string];
    /** Leaves out the line that explains the shades. */
    hideLegend?: boolean;
    /** Runs when someone presses a day. */
    onDayPress?: (day: string, value: number) => void;
    /** The language of the dates. */
    locale?: string;
  };

const NONE: readonly HeatDay[] = [];
const shades = [
  "var(--btn-soft)",
  ...[28, 50, 74, 100].map((part) => `color-mix(in srgb, var(--btn-live) ${part}%, var(--btn-panel))`),
];
const plain = (value: number) => value.toLocaleString("en-US");

/** Without enough room it starts at the newest day that has a value. */
function toNewest(box: HTMLElement | null) {
  if (!box || box.scrollWidth <= box.clientWidth) return;
  const days = [...box.querySelectorAll<HTMLElement>("[data-day]")];
  const newest = days.filter((day) => day.dataset.some).sort((a, b) => (a.dataset.day! < b.dataset.day! ? 1 : -1))[0];
  const rtl = getComputedStyle(box).direction === "rtl";
  const scale = scaleOf(box);
  const [frame, day] = [box, newest].map((each) => each && shrink(each.getBoundingClientRect(), scale));
  box.scrollLeft +=
    !day || !frame
      ? rtl
        ? -box.scrollWidth
        : box.scrollWidth
      : rtl
        ? Math.min(0, day.left - frame.left - 24)
        : Math.max(0, day.right - frame.right + 24);
}

export type HeatParts = {
  /** Adds to a square. */
  day?: (day: string, value: number) => ComponentProps<"button">;
  onKey?: (event: KeyboardEvent<HTMLElement>, day: string, to: string | null) => void;
  /** Stands at the start of the line under the squares, in place of the day that is looked at. */
  note?: ReactNode;
};

export function HeatBase({
  values = NONE,
  from,
  to,
  label = "Activity",
  format = plain,
  max,
  cell = 12,
  legend = ["Less", "More"],
  hideLegend = false,
  onDayPress,
  locale = "en-US",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  parts,
  ...props
}: HeatBaseProps & { parts?: HeatParts }) {
  const today = useToday();
  const [at, setAt] = useState<string | null>(null);
  const [stop, setStop] = useState<string | null>(null);
  const found = new Map(values.map(({ day, value }) => [day, value]));
  const last =
    to ??
    values
      .map(({ day }) => day)
      .sort()
      .at(-1) ??
    today;
  const first = from ?? (last && addDays(last, -181));
  const start = first && weekStartOf(first, firstWeekday(locale));
  const weeks = start ? Math.max(1, Math.min(106, Math.ceil(countDays(start, last) / 7))) : 26;
  const most = max ?? Math.max(1, ...values.map(({ value }) => value));
  const level = (value: number) => (value <= 0 ? 0 : Math.min(4, Math.max(1, Math.ceil((value / most) * 4))));
  const say = (day: string) =>
    `${formatDay(day, locale, { weekday: "short", month: "short", day: "numeric", year: "numeric" })}: ${format(found.get(day) ?? 0)}`;
  const inside = (day: string) => day >= first && day <= last;
  const tab = stop && inside(stop) ? stop : last;

  function keys(event: KeyboardEvent<HTMLElement>) {
    const day = (event.target as HTMLElement).dataset.day;
    if (!day) return;
    const side = getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1;
    const by = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -7 * side, ArrowRight: 7 * side }[event.key];
    const next = by !== undefined ? addDays(day, by) : event.key === "Home" ? first : event.key === "End" ? last : null;
    const goes = next !== null && inside(next) ? next : null;
    parts?.onKey?.(event, day, goes);
    if (event.defaultPrevented || next === null) return;
    event.preventDefault();
    if (goes) event.currentTarget.querySelector<HTMLElement>(`[data-day="${goes}"]`)?.focus();
  }
  const names = start
    ? weekdayNames(
        Array.from({ length: 7 }, (_, index) => addDays(start, index)),
        locale,
      )
    : Array<string>(7).fill("");
  const months = start
    ? Array.from({ length: weeks }, (_, week) => {
        const day = Array.from({ length: 7 }, (_, index) => addDays(start, week * 7 + index)).find(
          (each) => inside(each) && dateOf(each) === 1,
        );
        return day && week < weeks - 1 ? { week, name: formatDay(day, locale, { month: "short" }) } : null;
      }).filter((each) => each !== null)
    : [];
  return (
    <div
      {...props}
      {...dress({ accent, theme, motion, corners, className, style }, "w-full min-w-0 text-start text-sm")}
    >
      <div
        className="overflow-x-auto overscroll-x-contain [contain:inline-size] [scrollbar-width:thin]"
        key={first}
        ref={toNewest}
      >
        <div
          role="grid"
          aria-label={label}
          aria-readonly
          onKeyDown={keys}
          onPointerLeave={() => setAt(null)}
          onBlur={() => setAt(null)}
          className="grid w-max gap-[3px] p-0.5"
          style={{ gridTemplateColumns: `auto repeat(${weeks}, ${cell}px)` }}
        >
          <div
            role="presentation"
            aria-hidden
            className={cn("relative col-span-full h-4 text-(--btn-muted)", fact)}
            style={{ fontSize: "0.6875rem" }}
          >
            {months.map(({ week, name }) => (
              <span
                key={week}
                className="absolute"
                style={{ insetInlineStart: `calc(2.25rem + ${week * (cell + 3)}px)` }}
              >
                {name}
              </span>
            ))}
          </div>
          {names.map((name, weekday) => (
            <div key={weekday} role="row" className="col-span-full grid grid-cols-subgrid">
              <span
                role="rowheader"
                className={cn(
                  "flex w-[calc(2.25rem-3px)] items-center text-[0.6875rem] leading-none text-(--btn-muted)",
                  weekday % 2 === 0 && "opacity-0",
                )}
                style={{ height: cell }}
              >
                {name}
              </span>
              {Array.from({ length: weeks }, (_, week) => {
                const day = start ? addDays(start, week * 7 + weekday) : "";
                if (!start || !inside(day)) return <span key={week} role="gridcell" aria-hidden />;
                const value = found.get(day) ?? 0;
                const added = parts?.day?.(day, value);
                return (
                  <span key={week} role="gridcell" className="flex">
                    <button
                      {...added}
                      type="button"
                      data-day={day}
                      data-some={value > 0 || undefined}
                      tabIndex={tab === day ? 0 : -1}
                      aria-label={say(day)}
                      onPointerEnter={(event) => {
                        setAt(day);
                        added?.onPointerEnter?.(event);
                      }}
                      onFocus={() => {
                        setAt(day);
                        setStop(day);
                      }}
                      onClick={(event) => {
                        onDayPress?.(day, value);
                        added?.onClick?.(event);
                      }}
                      className={cn(
                        "block size-full rounded-[min(0.1875rem,var(--btn-corner))]",
                        onDayPress || added ? "cursor-pointer" : "cursor-default",
                        line,
                        added?.className,
                      )}
                      style={{ height: cell, background: shades[level(value)], ...added?.style }}
                    />
                  </span>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <div
        className="mt-2.5 flex min-h-5 flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[0.8125rem] text-(--btn-muted)"
        style={{ maxWidth: `max(20rem, calc(2.25rem + ${weeks * (cell + 3)}px))` }}
      >
        <span className="min-w-0 truncate">
          {parts?.note ??
            (at ? (
              <span aria-hidden className="text-(--btn-text)">
                {say(at)}
              </span>
            ) : (
              label
            ))}
        </span>
        {!hideLegend && (
          <span
            role="img"
            aria-label={`From ${legend[0].toLowerCase()} to ${legend[1].toLowerCase()}, up to ${format(most)}`}
            className="flex shrink-0 items-center gap-1.5"
          >
            {legend[0]}
            <span className="flex gap-[3px]">
              {shades.map((shade) => (
                <span
                  key={shade}
                  className="size-2.5 rounded-[min(0.125rem,var(--btn-corner))]"
                  style={{ background: shade }}
                />
              ))}
            </span>
            {legend[1]}
          </span>
        )}
      </div>
    </div>
  );
}
