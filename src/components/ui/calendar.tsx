"use client";

import { cn } from "@/lib/cn";
import { dayRules, firstWeekday, monthStart, rangeRules, type CalendarRange, type CalendarRules } from "./calendar-dates";
import { Arrow, BackToToday, CalendarFrame, CalendarPage, TitleButton, Weekdays } from "./parts/calendar-body";
import { Days } from "./parts/calendar-days";
import { english, type CalendarBaseProps, type CalendarLabels } from "./parts/calendar-props";
import { CalendarShell } from "./parts/calendar-shell";
import { useCalendarPicker } from "./parts/use-calendar";

export type { CalendarLabels, CalendarRange };

export type CalendarMode = "single" | "range";
/** A day or null, or a range, depending on the mode. */
export type CalendarValue<Mode extends CalendarMode = CalendarMode> = Mode extends "range" ? CalendarRange : string | null;

export type CalendarProps<Mode extends CalendarMode = "single"> = CalendarBaseProps & {
  /** Pick one day, or a range from one day to another. Left out, it is one day. */
  mode?: Mode;
  /** A card, the same without its frame, or a field that opens it and can be typed in. */
  variant?: "card" | "plain" | "field";
  /** What is picked, as text: `"2026-06-24"`, or `{ from, to }` in range mode. */
  value?: CalendarValue<Mode>;
  /** What is picked at the start, when you do not keep the value yourself. */
  defaultValue?: CalendarValue<Mode>;
  /** Runs on every change. A range has no `to` until its second day is picked. */
  onValueChange?: (value: CalendarValue<Mode>) => void;
  /** The most days in a range. */
  maxDays?: number;
  /** Its own words, for another language. */
  labels?: Partial<CalendarLabels>;
};

export function Calendar<Mode extends CalendarMode = "single">({
  mode,
  variant = "card",
  value,
  defaultValue,
  onValueChange,
  min,
  max,
  unavailable,
  minDays,
  maxDays,
  unbroken = false,
  weekNumbers = false,
  weekStart,
  locale = "en-US",
  size = "medium",
  defaultMonth,
  onMonthChange,
  label,
  placeholder,
  name,
  disabled = false,
  labels,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  id,
  ...props
}: CalendarProps<Mode>) {
  const words = { ...english, ...labels };
  const limits = { min, max, unavailable, minDays, maxDays, unbroken };
  const first = weekStart ?? firstWeekday(locale);
  const picker = useCalendarPicker<CalendarValue>({
    rules: (today) => (mode === "range" ? rangeRules(limits, locale, today) : dayRules(limits, locale, today)) as unknown as CalendarRules<CalendarValue>,
    limits,
    value,
    defaultValue,
    onValueChange: onValueChange as ((value: CalendarValue) => void) | undefined,
    weekStart: first,
    defaultMonth,
    onMonthChange,
    field: variant === "field",
    disabled,
    motion,
  });

  return (
    <CalendarShell
      picker={picker}
      shape={variant}
      words={words}
      given={{ size, weekNumbers, label, placeholder, name, accent, theme, motion, corners, className, style, id }}
      {...props}
    >
      <CalendarFrame picker={picker} name={label} locale={locale} className={cn("w-[calc(var(--day)*7+var(--lead))]", !picker.ready && "invisible")}>
        {({ prevButtonProps, nextButtonProps }) => (
          <>
            <div className="relative mb-1 flex h-8 items-center">
              <TitleButton picker={picker} locale={locale} />
              <div className="ms-auto flex items-center">
                <BackToToday picker={picker}>{words.today}</BackToToday>
                <Arrow by={-1} label={words.previous} {...prevButtonProps} />
                <Arrow by={1} label={words.next} {...nextButtonProps} />
              </div>
            </div>
            <CalendarPage picker={picker} locale={locale} names={<Weekdays weekStart={first} locale={locale} />}>
              {(month, live) => <Days picker={picker} from={monthStart(month)} weekNumbers={weekNumbers} locale={locale} live={live} />}
            </CalendarPage>
          </>
        )}
      </CalendarFrame>
    </CalendarShell>
  );
}
