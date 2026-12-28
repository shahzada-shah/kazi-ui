"use client";

import { useId, useLayoutEffect, useRef, type ComponentProps, type KeyboardEvent, type ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { useToday } from "@/hooks/use-today";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Button } from "../button";
import { addDays, firstWeekday, formatDay, saySpan, sayDay, weekStartOf } from "../calendar-dates";
import { spansOn, type SchedulerEvent, type Span } from "./agenda";
import { fact, lineInside } from "./button-parts";
import { halfDays, toTime, writeTime } from "./day-time";
import { ChevronLeftIcon, ChevronRightIcon } from "./signs";
import { dress, panel } from "./dress";

export type SchedulerBaseProps = Omit<ComponentProps<"section">, "children"> &
  Look & {
    /** What happens, with a start and an end. */
    events?: readonly SchedulerEvent[];
    /** A whole week, or one day. */
    view?: "week" | "day";
    /** A day in the week that shows, as `"2026-06-24"`, when you keep it yourself. */
    date?: string;
    /** The day it starts on. Left out, it is today. */
    defaultDate?: string;
    /** Called with a day in the week or the day it goes to. */
    onDateChange?: (date: string) => void;
    /** Runs when someone presses an event. */
    onEventPress?: (event: SchedulerEvent) => void;
    /** The first and the last hour that show. */
    hours?: readonly [number, number];
    /** Leaves out Saturday and Sunday. */
    workdays?: boolean;
    /** Decides the words, the first day of the week, and how times are written. */
    locale?: string;
    /** What it is, for screen readers. */
    label?: string;
    /** What the buttons say. */
    labels?: { today?: string; before?: string; after?: string };
    /** Shown while nothing is on. */
    empty?: ReactNode;
  };

export type EventGrip = { props?: ComponentProps<"button">; inside?: ReactNode; moved?: Partial<SchedulerEvent> };

const NONE: readonly SchedulerEvent[] = [];
const kinds = {
  solid: "border-transparent bg-(--btn-live-solid) text-(--btn-live-on)",
  soft: "border-[color-mix(in_oklab,var(--btn-live)_30%,var(--btn-panel))] bg-[color-mix(in_oklab,var(--btn-live)_14%,var(--btn-panel))]",
  outline: "border-dashed border-(--btn-faint) bg-(--btn-panel)",
};

export function SchedulerBase({
  events = NONE,
  view = "week",
  date,
  defaultDate,
  onDateChange,
  onEventPress,
  hours: [first, last] = [8, 19],
  workdays = false,
  locale = "en-US",
  label = "Schedule",
  labels,
  empty = "Nothing on these days",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  grip,
  ...props
}: SchedulerBaseProps & {
  /** Adds to an event, for one that can be moved. */
  grip?: (span: Span, days: readonly string[]) => EventGrip;
}) {
  const id = useId();
  const today = useToday();
  const [kept, setDate] = useKept<string>(date, defaultDate ?? "", onDateChange);
  const day = kept || today;
  const grid = useRef<HTMLDivElement>(null);
  const halves = halfDays(locale);
  const start = day && (view === "day" ? day : weekStartOf(day, workdays ? 1 : firstWeekday(locale)));
  const days = start
    ? Array.from({ length: view === "day" ? 1 : workdays ? 5 : 7 }, (_, index) => addDays(start, index))
    : [];
  const step = view === "day" ? 1 : 7;
  const span = (last - first) * 60;
  const shown = days.map((each) => spansOn(events, each).filter(({ from, to }) => to > first * 60 && from < last * 60));
  const total = shown.reduce((sum, each) => sum + each.length, 0);
  const at = (minutes: number) =>
    `${((Math.min(last * 60, Math.max(first * 60, minutes)) - first * 60) / span) * 100}%`;

  // On a phone the week is wider than the screen, so it starts at today.
  useLayoutEffect(() => {
    const box = grid.current;
    const column = box?.querySelector<HTMLElement>(`[data-day="${day}"]`);
    if (box && column && box.scrollWidth > box.clientWidth) box.scrollLeft = column.offsetLeft - 55;
  }, [day]);

  /** Up and down stay in the day, left and right go to the closest one on another day. */
  function keys(event: KeyboardEvent<HTMLDivElement>) {
    const from = event.target as HTMLElement;
    if (event.defaultPrevented || !from.dataset.event) return;
    const columns = [...event.currentTarget.querySelectorAll<HTMLElement>("[data-day]")].map((column) => [
      ...column.querySelectorAll<HTMLElement>("[data-event]"),
    ]);
    const column = columns.findIndex((each) => each.includes(from));
    let next: HTMLElement | undefined;
    if (/^Arrow(Up|Down)$/.test(event.key))
      next = columns[column][columns[column].indexOf(from) + (event.key === "ArrowDown" ? 1 : -1)];
    else if (/^Arrow(Left|Right)$/.test(event.key)) {
      const way =
        (event.key === "ArrowRight" ? 1 : -1) * (getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1);
      const near = (one: HTMLElement) => Math.abs(Number(one.dataset.from) - Number(from.dataset.from));
      for (let index = column + way; columns[index] && !next; index += way)
        next = [...columns[index]].sort((a, b) => near(a) - near(b))[0];
    } else if (event.key === "Home") next = columns.flat()[0];
    else if (event.key === "End") next = columns.flat().at(-1);
    else return;
    event.preventDefault();
    next?.focus();
  }
  const quiet = { size: "small", variant: "quiet" } as const;
  return (
    <section
      {...props}
      aria-label={label}
      {...dress(
        { accent, theme, motion, corners, className, style },
        panel,
        "flex w-full min-w-0 flex-col overflow-clip text-start text-sm",
      )}
    >
      <div className="flex items-center gap-1 border-b border-(--btn-line) py-2 ps-4 pe-2">
        <h3 className="min-w-0 flex-1 truncate font-medium" aria-live="polite">
          {view === "day"
            ? day && formatDay(day, locale, { weekday: "long", month: "long", day: "numeric" })
            : days.length > 0 && saySpan({ from: days[0], to: days.at(-1)! }, locale)}
        </h3>
        <Button {...quiet} disabled={!today || days.includes(today)} onClick={() => setDate(today)}>
          {labels?.today ?? "Today"}
        </Button>
        <Button
          {...quiet}
          icon={<ChevronLeftIcon className="rtl:rotate-180" />}
          aria-label={labels?.before ?? (step === 1 ? "The day before" : "The week before")}
          disabled={!day}
          onClick={() => setDate(addDays(day, -step))}
        />
        <Button
          {...quiet}
          icon={<ChevronRightIcon className="rtl:rotate-180" />}
          aria-label={labels?.after ?? (step === 1 ? "The day after" : "The week after")}
          disabled={!day}
          onClick={() => setDate(addDays(day, step))}
        />
      </div>
      <div
        ref={grid}
        role="group"
        aria-label={label}
        tabIndex={total ? undefined : 0}
        onKeyDown={keys}
        className={cn(
          "max-h-[34rem] min-h-0 overflow-auto overscroll-contain [contain:inline-size] [scrollbar-width:thin]",
          lineInside,
        )}
      >
        <div
          className="relative grid [--hour:3rem]"
          style={{
            gridTemplateColumns: `3.5rem repeat(${days.length || 1}, minmax(${view === "day" ? 0 : 6.5}rem, 1fr))`,
          }}
        >
          <div
            aria-hidden
            className={cn(
              "sticky start-0 z-3 border-e border-(--btn-line) bg-(--btn-panel) text-end text-(--btn-muted)",
              fact,
              "text-[0.6875rem]",
            )}
          >
            <div className="sticky top-0 z-1 h-10 border-b border-(--btn-line) bg-(--btn-panel)" />
            {Array.from({ length: last - first }, (_, index) => (
              <div key={index} className="h-(--hour) pe-2">
                <span className={cn("relative block", index > 0 && "-top-2")}>
                  {index > 0 &&
                    (halves
                      ? writeTime(toTime((first + index) * 60), true).replace(":00", "")
                      : toTime((first + index) * 60))}
                </span>
              </div>
            ))}
          </div>
          {days.map((each, column) => (
            <div
              key={each}
              data-day={each}
              role="group"
              aria-labelledby={`${id}-${each}`}
              className={cn("min-w-0 border-(--btn-line)", column > 0 && "border-s")}
            >
              <p
                id={`${id}-${each}`}
                aria-label={formatDay(each, locale, { weekday: "long", month: "long", day: "numeric" })}
                aria-current={each === today ? "date" : undefined}
                className="sticky top-0 z-2 flex h-10 items-center justify-center gap-1.5 border-b border-(--btn-line) bg-(--btn-panel) text-[0.8125rem] text-(--btn-muted)"
              >
                {formatDay(each, locale, { weekday: "short" })}
                <span
                  className={cn(
                    "grid h-6 min-w-6 place-items-center rounded-full px-1 font-medium tabular-nums",
                    each === today ? "bg-(--btn-live-solid) text-(--btn-live-on)" : "text-(--btn-text)",
                  )}
                >
                  {Number(each.slice(8))}
                </span>
              </p>
              <div
                data-column=""
                className="relative bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_calc(var(--hour)-1px),var(--btn-line)_calc(var(--hour)-1px),var(--btn-line)_var(--hour))]"
                style={{ height: `calc(${last - first} * var(--hour))` }}
              >
                {shown[column].map((place) => {
                  const { event, from, to, lane, lanes } = place;
                  const more = grip?.(place, days);
                  const small = to - from < 45;
                  const [begins, ends] = [from, to].map((each) => writeTime(toTime(each), halves));
                  const time = `${begins} – ${ends}`;
                  // Says AM or PM once when both are.
                  const short =
                    begins.slice(-3) === ends.slice(-3) && halves ? `${begins.slice(0, -3)} – ${ends}` : time;
                  return (
                    <button
                      key={event.id}
                      type="button"
                      data-event={event.id}
                      data-from={from}
                      aria-label={`${event.title}, ${sayDay(each, locale, false)}, ${time}${event.detail ? `, ${event.detail}` : ""}`}
                      onClick={() => onEventPress?.(event)}
                      {...more?.props}
                      className={cn(
                        "absolute min-h-5 cursor-pointer overflow-hidden rounded-[min(0.5rem,var(--btn-corner))] border px-2 text-start text-[0.75rem] leading-4 transition-[filter,border-color] duration-150 hover:border-(--btn-faint)",
                        kinds[event.look ?? "soft"],
                        small ? "flex items-center gap-1.5 py-0" : "flex flex-col items-stretch justify-start py-1",
                        lineInside,
                        more?.props?.className,
                      )}
                      style={{
                        top: `calc(${at(from)} + 1px)`,
                        height: `calc(${at(to)} - ${at(from)} - 3px)`,
                        insetInlineStart: `calc(${(lane / lanes) * 100}% + 2px)`,
                        width: `calc(${100 / lanes}% - 4px)`,
                        ...more?.props?.style,
                      }}
                    >
                      <span className={cn("block truncate font-medium", !small && "leading-4")}>{event.title}</span>
                      <span className={cn("block truncate", fact, "text-[0.6875rem]")}>
                        {small || lanes > 2 ? begins : short}
                      </span>
                      {!small && to - from >= 75 && event.detail && (
                        <span className="block truncate">{event.detail}</span>
                      )}
                      {more?.inside}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          {days.length > 0 && total === 0 && (
            <p className="pointer-events-none absolute inset-x-0 top-1/2 text-center text-(--btn-muted)">{empty}</p>
          )}
        </div>
      </div>
    </section>
  );
}
