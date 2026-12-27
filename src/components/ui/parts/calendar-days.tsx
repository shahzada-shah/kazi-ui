"use client";

import { parseDate } from "@internationalized/date";
import { useRef, type ComponentProps, type ReactNode } from "react";
import { useCalendarCell, useCalendarGrid } from "react-aria";
import type { CalendarState, RangeCalendarState } from "react-stately";
import { cn } from "@/lib/cn";
import {
  addDays,
  dateOf,
  formatDay,
  isBlocked,
  monthEnd,
  monthStart,
  rangeFits,
  weekday,
  weekNumber,
  weeksOf,
} from "../calendar-dates";
import type { CalendarPicker } from "./use-calendar";

/** What a day says besides its number. */
export type DayExtra = {
  /** Drawn under the number. It gets whether the day is picked. */
  below?: (on: boolean) => ReactNode;
  /** Takes the place of the dot under today. */
  replacesDot?: boolean;
  /** Read out after the date. */
  spoken?: string;
};

export type DaysProps<Value> = {
  picker: CalendarPicker<Value>;
  /** The month to draw, or the first day of one week. */
  from: string;
  oneWeek?: boolean;
  /** Shows the days around the month that fill its first and last week. */
  outside?: boolean;
  weekNumbers: boolean;
  locale: string;
  extra?: (day: string) => DayExtra | undefined;
  /** Whether it can be used. A page on its way out is only a picture. */
  live: boolean;
};

type State = CalendarState<"single"> | CalendarState<"multiple"> | RangeCalendarState;

/** The days of a month, or of one week. */
export function Days<Value>({
  picker,
  from: page,
  oneWeek = false,
  outside = true,
  weekNumbers,
  locale,
  extra,
  live,
}: DaysProps<Value>) {
  const {
    rules,
    limits,
    picked: days,
    done,
    anchor,
    held,
    near,
    today,
    still,
    weekStart,
    state,
    pick,
    setNear,
  } = picker;
  const { kind } = rules;
  const month = oneWeek ? null : page;
  const weeks = oneWeek
    ? [Array.from({ length: 7 }, (_, index) => addDays(page, index))]
    : weeksOf(page, weekStart, outside);
  const all = weeks.flat();
  const inMonth = (day: string) => !month || monthStart(day) === month;
  const drawn = (day: string) => outside || inMonth(day);

  // While one end is held, the other stays and this one follows the pointer.
  const picked = held ? [held, near ?? days.find((day) => day !== held) ?? held].sort() : days;
  const [from, to] = kind !== "range" ? [] : anchor && near ? [anchor, near].sort() : picked;
  const open = Boolean(anchor && near && !held);
  const thumbs = picked.filter((day, index) => all.includes(day) && drawn(day) && picked.indexOf(day) === index);
  const glide = !still && "duration-300 ease-[var(--motion-ease,cubic-bezier(0.22,1,0.36,1))]";

  const Grid = live ? LiveGrid : StillGrid;
  return (
    <Grid state={state} start={month ?? page} end={month ? monthEnd(month) : all[6]} className="relative">
      {/* The band of a range, one piece for each week, and what is picked. They glide under the numbers. */}
      <div aria-hidden className="absolute inset-y-0 end-0 start-(--lead)">
        {from &&
          to &&
          from !== to &&
          weeks.map((week, row) => {
            const inside = week.flatMap((day, column) => (day >= from && day <= to && drawn(day) ? [column] : []));
            if (inside.length === 0) return null;
            return (
              <span
                key={row}
                className={cn(
                  "absolute h-[calc(var(--day)-4px)] rounded-(--cal-corner) starting:opacity-0",
                  open ? "bg-(--cal-hover)" : "bg-(--cal-band)",
                  glide && "transition-[inset-inline-start,width,background-color,opacity]",
                  glide,
                )}
                style={{
                  top: `calc(var(--day) * ${row} + 2px)`,
                  insetInlineStart: `calc(var(--day) * ${inside[0]} + 2px)`,
                  width: `calc(var(--day) * ${inside.length} - 4px)`,
                }}
              />
            );
          })}
        {thumbs.map((day) => {
          const place = all.indexOf(day);
          return (
            <span
              key={kind === "days" ? day : picked.indexOf(day)}
              className={cn(
                "absolute size-[calc(var(--day)-4px)] rounded-(--cal-corner) bg-(--cal-solid) starting:scale-50 starting:opacity-0",
                glide && "transition-[inset-inline-start,top,scale,opacity]",
                glide,
              )}
              style={{
                top: `calc(var(--day) * ${Math.floor(place / 7)} + 2px)`,
                insetInlineStart: `calc(var(--day) * ${place % 7} + 2px)`,
              }}
            />
          );
        })}
      </div>

      {weeks.map((week) => (
        <div key={week[0]} role="row" className="relative flex h-(--day) items-center">
          {weekNumbers && (
            <span role="rowheader" className="w-(--lead) text-center text-[0.625rem] text-(--cal-muted) opacity-70">
              {weekNumber(week[0])}
            </span>
          )}
          {week.map((day) => {
            if (!drawn(day)) return <span key={day} role="gridcell" className="size-(--day)" />;
            const on = thumbs.includes(day);
            const off = isBlocked(day, limits);
            const more = extra?.(day);
            const reached = kind !== "range" || !anchor || done || rangeFits(anchor, day, limits);
            const face: FaceProps = {
              day,
              "aria-current": day === today ? "date" : undefined,
              className: cn(
                "moves flex size-[calc(var(--day)-4px)] flex-col items-center justify-center rounded-(--cal-corner) leading-none font-medium outline-none [--glint:none] focus-visible:outline-1 focus-visible:outline-solid focus-visible:-outline-offset-1 focus-visible:outline-(--cal-muted)",
                !on && !off && "hover:bg-(--cal-hover)",
                [0, 6].includes(weekday(day)) && "text-(--cal-soft)",
                day === today && !on && "font-semibold text-(--cal-tone)",
                !inMonth(day) && "text-(--cal-muted)",
                !reached && !on && "text-(--cal-faint)",
                off && "cursor-not-allowed text-(--cal-faint)",
                off && !isBlocked(day, { min: limits.min, max: limits.max }) && "line-through decoration-1",
                on && "text-(--cal-on)",
              ),
              children: (
                <>
                  {dateOf(day)}
                  {more?.below?.(on)}
                  {day === today && !more?.replacesDot && (
                    <span aria-hidden className="absolute bottom-[12%] size-[3px] rounded-full bg-current" />
                  )}
                </>
              ),
            };
            if (live && inMonth(day)) return <LiveDay key={day} state={state} spoken={more?.spoken} {...face} />;
            // A neighbor of the month can be picked too. The keys go to it on its own page.
            return (
              <span key={day} role="gridcell" aria-disabled={off || undefined} className={place}>
                <Face
                  {...face}
                  tabIndex={-1}
                  aria-disabled={off || undefined}
                  aria-label={[
                    formatDay(day, locale, { weekday: "long", month: "long", day: "numeric", year: "numeric" }),
                    more?.spoken,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                  onClick={() => pick(day)}
                  onPointerEnter={(event) => event.pointerType === "mouse" && setNear(day)}
                />
              </span>
            );
          })}
        </div>
      ))}
    </Grid>
  );
}

const place = "grid size-(--day) place-items-center";

type FaceProps = Omit<ComponentProps<"button">, "ref"> & { day: string };

function LiveDay({ state, spoken, ...face }: FaceProps & { state: State; spoken?: string }) {
  const element = useRef<HTMLButtonElement>(null);
  const { cellProps, buttonProps } = useCalendarCell({ date: parseDate(face.day) }, state, element);
  return (
    <span {...cellProps} className={place}>
      <Face
        {...face}
        {...buttonProps}
        element={element}
        aria-label={[buttonProps["aria-label"], spoken].filter(Boolean).join(", ")}
      />
    </span>
  );
}

function Face({ day, element, ...props }: FaceProps & { element?: React.RefObject<HTMLButtonElement | null> }) {
  return <button {...props} ref={element} type="button" data-day={day} />;
}

type GridProps = { state: State; start: string; end: string; className: string; children: ReactNode };

function LiveGrid({ state, start, end, ...props }: GridProps) {
  const { gridProps } = useCalendarGrid({ startDate: parseDate(start), endDate: parseDate(end) }, state);
  return <div {...gridProps} {...props} />;
}

const StillGrid = ({ className, children }: GridProps) => (
  <div role="grid" className={className}>
    {children}
  </div>
);
