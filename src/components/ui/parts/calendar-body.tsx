"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { I18nProvider, isRTL, useButton, useCalendar, useRangeCalendar, type CalendarAria } from "react-aria";
import type { CalendarState, RangeCalendarState } from "react-stately";
import { cn } from "@/lib/cn";
import { formatDay, isBlocked, weekdayNames, weeksOf, yearOf } from "../calendar-dates";
import { Chevron, Choices, Pages, plainButton } from "./calendar-parts";
import { LEVELS, type CalendarPicker } from "./use-calendar";

type Arrows = Pick<CalendarAria, "prevButtonProps" | "nextButtonProps">;

/** What React Aria needs around a calendar. It also reads out a new month and a new pick. */
export function CalendarFrame<Value>({
  picker,
  name,
  locale,
  className,
  children,
}: {
  picker: CalendarPicker<Value>;
  name?: string;
  locale: string;
  className?: string;
  children: (arrows: Arrows) => ReactNode;
}) {
  const { state, ready, today } = picker;
  const frame = { name, className, children, dir: isRTL(locale) ? "rtl" : undefined };
  return (
    // It starts over once the browser has said what day it is.
    <I18nProvider key={String(ready && Boolean(today))} locale={locale}>
      {!today ? (
        // React Aria reads the clock, which a page that is drawn ahead of time may not do.
        <div role="application" aria-label={name} className={className} dir={frame.dir}>
          {children({ prevButtonProps: {}, nextButtonProps: {} })}
        </div>
      ) : "highlightedRange" in state ? (
        <RangeFrame state={state} {...frame} />
      ) : (
        <DayFrame state={state} {...frame} />
      )}
    </I18nProvider>
  );
}

type FrameProps<State> = {
  state: State;
  name?: string;
  className?: string;
  dir?: string;
  children: (arrows: Arrows) => ReactNode;
};

function DayFrame({
  state,
  name,
  children,
  ...props
}: FrameProps<CalendarState<"single"> | CalendarState<"multiple">>) {
  const { calendarProps, ...arrows } = useCalendar({ "aria-label": name }, state as CalendarState);
  return (
    <div {...calendarProps} {...props}>
      {children(arrows)}
    </div>
  );
}

function RangeFrame({ state, name, children, ...props }: FrameProps<RangeCalendarState>) {
  const frame = useRef<HTMLDivElement>(null);
  const { calendarProps, ...arrows } = useRangeCalendar({ "aria-label": name }, state, frame);
  return (
    <div {...calendarProps} {...props} ref={frame}>
      {children(arrows)}
    </div>
  );
}

/** Goes to the next page or the one before. */
export function Arrow({ by, label, ...props }: { by: 1 | -1; label: string } & Arrows["prevButtonProps"]) {
  const element = useRef<HTMLButtonElement>(null);
  const { buttonProps } = useButton({ ...props, "aria-label": label }, element);
  return (
    <button
      {...buttonProps}
      ref={element}
      className={cn(
        plainButton,
        "size-8 text-(--cal-muted) hover:text-(--cal-text) disabled:pointer-events-none disabled:opacity-30",
      )}
    >
      <Chevron className={cn("size-4", by < 0 ? "rotate-180 rtl:rotate-0" : "rtl:rotate-180")} />
    </button>
  );
}

/** Goes back to today, once it is out of sight. */
export function BackToToday<Value>({
  picker: { level, today, isShown, limits, show },
  children,
}: {
  picker: CalendarPicker<Value>;
  children: ReactNode;
}) {
  if (level !== "days" || !today || isShown(today) || isBlocked(today, { min: limits.min, max: limits.max }))
    return null;
  return (
    <button
      type="button"
      onClick={() => show(today)}
      className={cn(
        plainButton,
        "h-8 px-2.5 text-[0.8125rem] font-medium text-(--cal-muted) hover:text-(--cal-text) motion-safe:animate-[look-label-in_0.3s_ease-out]",
      )}
    >
      {children}
    </button>
  );
}

/** The month and the year, on a button that shows more of them. */
export function TitleButton<Value>({
  picker: { level, setLevel, still, start, turned },
  locale,
  day = start,
  expanded = level !== "days",
  onPress = () => setLevel(LEVELS[(LEVELS.indexOf(level) + 1) % 3]),
  className,
}: {
  picker: CalendarPicker<Value>;
  locale: string;
  /** A day in the month it names. */
  day?: string;
  expanded?: boolean;
  onPress?: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onPress}
      aria-expanded={expanded}
      className={cn(plainButton, "group h-8 gap-1 px-2 font-semibold tracking-[-0.015em] text-(--cal-text)", className)}
    >
      {level === "years" ? (
        `${yearOf(day)} – ${yearOf(day) + 11}`
      ) : (
        <span
          key={day}
          className={cn(
            "inline-block whitespace-nowrap",
            turned && !still && "motion-safe:animate-[look-label-in_0.35s_cubic-bezier(0.22,1,0.36,1)]",
          )}
        >
          {level === "days" && <>{formatDay(day, locale, { month: "long" })} </>}
          <span className={level === "days" ? "text-(--cal-muted)" : undefined}>{yearOf(day)}</span>
        </span>
      )}
      <Chevron
        className={cn(
          "size-3.5 text-(--cal-muted) opacity-0 transition duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 group-aria-expanded:opacity-100 pointer-coarse:opacity-100",
          expanded ? "-rotate-90" : "rotate-90",
        )}
      />
    </button>
  );
}

/** The names of the days above their columns. */
export const Weekdays = ({
  weekStart,
  locale,
  className,
}: {
  weekStart: number;
  locale: string;
  className?: string;
}) => (
  <div className={cn("flex h-7 items-center ps-(--lead) text-[0.6875rem] font-medium text-(--cal-muted)", className)}>
    {weekdayNames(weeksOf("2026-06-01", weekStart)[0], locale).map((name, day) => (
      <span key={day} className="w-(--day) text-center">
        {name}
      </span>
    ))}
  </div>
);

/** The page of days, months or years, and how one follows the other. */
export function CalendarPage<Value>({
  picker,
  locale,
  names,
  kind = "",
  rows = 6,
  children,
}: {
  picker: CalendarPicker<Value>;
  locale: string;
  names: ReactNode;
  /** Tells apart pages of days that are drawn in another way. */
  kind?: string;
  rows?: number;
  /** Draws the days from a day on. Only a page that is live can be used. */
  children: (start: string, live: boolean, kind: string) => ReactNode;
}) {
  const { level, start, still, swipe, setNear, limits, shown, today, show, setLevel, clear } = picker;
  return (
    <div
      onPointerDownCapture={swipe}
      onPointerLeave={() => setNear(null)}
      onKeyDown={(event) => {
        if (level !== "days" || (event.key !== "Backspace" && event.key !== "Delete")) return;
        event.preventDefault();
        clear();
      }}
      className={cn(
        "relative h-[calc(var(--day)*var(--rows)+1.75rem)] touch-pan-y overflow-clip select-none",
        !still && "transition-[height] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)]",
      )}
      style={{ "--rows": level === "days" ? rows : 6 } as CSSProperties}
    >
      <div aria-hidden className={cn("transition-opacity duration-200", level !== "days" && "opacity-0")}>
        {names}
      </div>
      <Pages at={`${LEVELS.indexOf(level)}${level === "days" ? kind : ""}|${start}`} still={still}>
        {(at, leaving) => {
          const [name, day] = at.split("|");
          if (name[0] === "0") return children(day, !leaving && Boolean(today), name.slice(1));
          const years = name[0] === "2";
          return (
            <Choices
              years={years}
              from={day}
              locale={locale}
              min={limits.min}
              max={limits.max}
              now={shown.slice(0, years ? 4 : 7)}
              today={today}
              onChoose={(next) => {
                show(next);
                setLevel(years ? "months" : "days");
              }}
            />
          );
        }}
      </Pages>
    </div>
  );
}
