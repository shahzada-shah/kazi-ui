"use client";

import { onScreen } from "@/lib/on-screen";
import { useId, type ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import { Button } from "../button";
import { firstWeekday, formatDay } from "../calendar-dates";
import { Switch } from "../switch";
import { Timepicker } from "../timepicker";
import { toMinutes, toTime } from "./day-time";
import { Framed, type FramedProps } from "./framed";
import { PlusIcon, TrashIcon } from "./signs";

export type TimeSpan = { from: string; to: string };
/** The hours of each day, by its number: 0 is Sunday. A day that is not there is closed. */
export type WeekHours = Partial<Record<number, TimeSpan[]>>;

export type HoursBaseProps = FramedProps & {
  /** The hours, when you keep them yourself. */
  value?: WeekHours;
  /** The hours at the start. */
  defaultValue?: WeekHours;
  /** Runs on every change. */
  onValueChange?: (value: WeekHours) => void;
  /** What a day that is opened starts with. */
  fresh?: TimeSpan;
  /** Decides the names of the days, the first one, and how times are written. */
  locale?: string;
  /** What it says in its small parts. */
  labels?: { closed?: string; add?: string; remove?: string; from?: string; to?: string };
};

const NONE: WeekHours = {};
// A week in which the first day was a Sunday.
export const dayName = (day: number, locale: string, width: "long" | "short" = "long") =>
  formatDay(`2023-01-0${day + 1}`, locale, { weekday: width });

/** What is wrong with the hours of a day. */
function sayWrong(spans: readonly TimeSpan[], index: number) {
  const { from, to } = spans[index];
  if (from && to && from >= to) return "It has to end after it starts.";
  if (spans.some((other, place) => place < index && other.from < to && from < other.to))
    return "This is at the same time as another one.";
}

export function HoursBase({
  value,
  defaultValue = NONE,
  onValueChange,
  fresh = { from: "09:00", to: "17:00" },
  locale = "en-US",
  labels,
  label = "Opening hours",
  size = "medium",
  disabled,
  tools,
  ...given
}: HoursBaseProps & {
  /** Shown at the end of a day that is open. */
  tools?: (day: number, hours: WeekHours, change: (hours: WeekHours) => void) => ReactNode;
}) {
  const id = useId();
  const [hours, setHours] = useKept(value, defaultValue, onValueChange);
  const first = firstWeekday(locale);
  const set = (day: number, spans: TimeSpan[]) => setHours({ ...hours, [day]: spans });
  const small = size === "large" ? "medium" : "small";
  return (
    <Framed id={id} group given={{ ...given, size, label, disabled }}>
      <ul ref={onScreen} className="kazi-list @container m-0 list-none divide-y divide-(--btn-line) p-0">
        {Array.from({ length: 7 }, (_, index) => (first + index) % 7).map((day) => {
          const spans = hours[day] ?? [];
          const name = dayName(day, locale);
          const last = spans.at(-1);
          // The next one starts an hour after the last one ends.
          const next =
            last && toMinutes(last.to) < 1320
              ? { from: toTime(toMinutes(last.to) + 60), to: toTime(Math.min(1425, toMinutes(last.to) + 240)) }
              : null;
          return (
            <li key={day} className="flex flex-wrap gap-x-4 gap-y-2 py-3">
              <div className="flex min-h-8 w-36 items-center self-start">
                <Switch
                  size={small}
                  label={name}
                  checked={spans.length > 0}
                  disabled={disabled}
                  onCheckedChange={(on) => set(day, on ? [fresh] : [])}
                />
              </div>
              <div className={cn("min-w-0 flex-1", spans.length > 0 && "@max-md:basis-56")}>
                {spans.length === 0 && (
                  <p className="flex min-h-8 items-center text-(--btn-muted)">{labels?.closed ?? "Closed"}</p>
                )}
                <ul ref={onScreen} className="kazi-list m-0 grid list-none gap-2 p-0">
                  {spans.map((span, index) => {
                    const wrong = sayWrong(spans, index);
                    const change = (part: Partial<TimeSpan>) =>
                      set(
                        day,
                        spans.map((each, place) => (place === index ? { ...each, ...part } : each)),
                      );
                    const which = spans.length > 1 ? `${name}, ${index + 1}` : name;
                    return (
                      <li key={index}>
                        <div className="flex items-center gap-2">
                          <Timepicker
                            size={small}
                            locale={locale}
                            className="max-w-32 @max-sm:[&_svg]:hidden"
                            aria-label={`${which}: ${labels?.from ?? "from"}`}
                            value={span.from}
                            disabled={disabled}
                            aria-invalid={Boolean(wrong) || undefined}
                            onValueChange={(from) => from && change({ from })}
                          />
                          <span aria-hidden className="h-px w-2 shrink-0 bg-(--btn-faint)" />
                          <Timepicker
                            size={small}
                            locale={locale}
                            className="max-w-32 @max-sm:[&_svg]:hidden"
                            aria-label={`${which}: ${labels?.to ?? "to"}`}
                            value={span.to}
                            disabled={disabled}
                            aria-invalid={Boolean(wrong) || undefined}
                            onValueChange={(to) => to && change({ to })}
                          />
                          <Button
                            size="small"
                            variant="quiet"
                            icon={<TrashIcon />}
                            aria-label={`${labels?.remove ?? "Remove"} ${which}`}
                            disabled={disabled}
                            onClick={() =>
                              set(
                                day,
                                spans.filter((_, place) => place !== index),
                              )
                            }
                          />
                        </div>
                        {wrong && (
                          <p role="alert" className="pt-1 text-[0.8125rem] text-(--btn-red)">
                            {wrong}
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
              <div className={cn("flex h-8 items-center", !spans.length && "invisible @max-md:hidden")}>
                <Button
                  size="small"
                  variant="quiet"
                  icon={<PlusIcon />}
                  aria-label={`${labels?.add ?? "Add hours to"} ${name}`}
                  disabled={disabled || !next}
                  onClick={() => next && set(day, [...spans, next])}
                />
                {spans.length > 0 && tools?.(day, hours, setHours)}
              </div>
            </li>
          );
        })}
      </ul>
    </Framed>
  );
}
