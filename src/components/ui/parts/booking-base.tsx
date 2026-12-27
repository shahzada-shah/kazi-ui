"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Button } from "../button";
import { Calendar } from "../calendar";
import { addDays, formatDay, monthEnd } from "../calendar-dates";
import { fact } from "./button-parts";
import { halfDays, writeTime } from "./day-time";
import { dayIn, joinWhen, moveWhen, timeIn } from "./date-time-base";
import { dress, panel } from "./dress";
import { shortTime } from "./duration-base";
import { PickBase } from "./pick-base";
import { ClockIcon, GlobeIcon } from "./signs";

/** A time that can be taken: `"09:30"`, or with more to say. */
export type BookingTime =
  | string
  | {
      time: string;
      /** Someone else has it. */ taken?: boolean;
      /** A few letters under it, such as `2 left`. */ detail?: string;
    };
export type BookingDay = { /** Such as `"2026-06-24"`. */ day: string; times: readonly BookingTime[] };
export type BookingBaseProps = Omit<ComponentProps<"div">, "children" | "defaultValue" | "title"> &
  Look & {
    /** The days with times to take. All others cannot be picked. */
    days?: readonly BookingDay[];
    /** The day and time that is picked, such as `"2026-06-24T09:30"`, when you keep it yourself. */
    value?: string | null;
    /** What is picked at the start. */
    defaultValue?: string | null;
    /** Runs when a time is picked, and with nothing when the day changes. */
    onValueChange?: (value: string | null) => void;
    /** What is booked. */
    title?: ReactNode;
    /** How long it takes, in minutes. */
    minutes?: number;
    /** Whose time it is, such as `Nairobi time`. */
    zone?: string;
    /** Adds a button that books it. When it gives a promise, the button waits for it. */
    onBook?: (value: string) => unknown;
    /** What that button says. */
    bookLabel?: string;
    /** What it says on a day without a free time. */
    empty?: ReactNode;
    /** The language of the dates. */
    locale?: string;
    /** Twelve hours with am and pm, or twenty-four. Left out, the language decides. */
    hours?: 12 | 24;
  };

const NONE: readonly BookingDay[] = [];
const readTime = (slot: BookingTime) =>
  typeof slot === "string"
    ? { time: slot, taken: false, detail: undefined }
    : { taken: false, detail: undefined, ...slot };
export const isFree = ({ times }: BookingDay) => times.some((slot) => !readTime(slot).taken);
/** Such as `Wednesday, June 24`. */
export const nameDay = (day: string, locale: string) =>
  formatDay(day, locale, { weekday: "long", month: "long", day: "numeric" });
/** That many days in a row. */
export const nextDays = (from: string, count: number) =>
  Array.from({ length: count }, (_, index) => addDays(from, index));

/** The free times of one day, as real radio buttons. */
export function Times({
  day,
  times,
  picked,
  onPick,
  halves,
  looks,
  label,
  tight,
}: {
  day: string;
  times: readonly BookingTime[];
  picked: string | null;
  onPick: (when: string) => void;
  halves: boolean;
  looks: Look;
  label: string;
  /** Under each other. */ tight?: boolean;
}) {
  return (
    <PickBase
      {...looks}
      aria-label={label}
      value={picked && dayIn(picked) === day ? timeIn(picked) : null}
      onValueChange={(time) => onPick(joinWhen(day, time))}
      items={times.map(readTime).map((slot) => ({
        ...slot,
        value: slot.time,
        name: [writeTime(slot.time, halves), slot.detail].filter(Boolean).join(", "),
        off: slot.taken && "taken",
      }))}
      row={tight ? "grid gap-1.5" : "grid grid-cols-[repeat(auto-fill,minmax(5.25rem,1fr))] gap-1.5"}
      tile={(item, on) =>
        cn(
          "grid min-h-9 min-w-0 place-items-center rounded-[min(0.625rem,var(--btn-corner))] border px-1 py-1 text-center transition-colors duration-150",
          item.off
            ? "border-transparent text-(--btn-muted) line-through opacity-60"
            : on
              ? "border-(--btn-solid) bg-(--btn-solid) text-(--btn-on)"
              : "border-(--btn-line) bg-(--btn-panel) hover:border-(--btn-faint)",
        )
      }
    >
      {(item, on) => (
        <span className="leading-tight">
          <span className={cn("block whitespace-nowrap", fact)}>{writeTime(item.time, halves)}</span>
          {item.detail && (
            <span className={cn("block text-[0.75rem]", !on && "text-(--btn-muted)")}>{item.detail}</span>
          )}
        </span>
      )}
    </PickBase>
  );
}

export function BookingBase({
  days = NONE,
  value,
  defaultValue = null,
  onValueChange,
  title,
  minutes = 30,
  zone,
  onBook,
  bookLabel = "Book",
  empty = "Nothing is free on this day",
  locale = "en-US",
  hours,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  over,
  body,
  ...props
}: BookingBaseProps & {
  /** Stands under the title. */
  over?: ReactNode;
  /** Takes the place of the calendar and the times. */
  body?: (picked: string | null, pick: (when: string) => void, halves: boolean) => ReactNode;
}) {
  const looks = { accent, theme, motion, corners };
  const [picked, setPicked] = useKept<string | null>(value, defaultValue, onValueChange);
  const open = days.filter(isFree);
  const [dayShown, setDayShown] = useState<string | null>(null);
  const [state, setState] = useState<"busy" | "failed" | null>(null);
  const day = dayShown ?? (picked ? dayIn(picked) : open[0]?.day) ?? null;
  const times = days.find((each) => each.day === day)?.times ?? [];
  const halves = hours ? hours === 12 : halfDays(locale);
  const last = days.at(-1)?.day;
  const book = async () => {
    if (!picked || !onBook) return;
    setState("busy");
    try {
      await onBook(picked);
      setState(null);
    } catch {
      setState("failed");
    }
  };
  const pick = (when: string) => {
    setState(null);
    setPicked(when);
  };
  const written = (when: string) => writeTime(timeIn(when), halves);
  return (
    <div
      role="group"
      aria-label={typeof title === "string" ? title : "Pick a time"}
      {...props}
      {...dress({ ...looks, className, style }, panel, "@container w-full min-w-0 overflow-clip text-start text-sm")}
    >
      <div className="border-b border-(--btn-line) px-4 py-3">
        {title && <h3 className="text-[0.9375rem] font-semibold tracking-[-0.01em]">{title}</h3>}
        <p className="mt-0.5 flex flex-wrap gap-x-4 gap-y-1 text-[0.8125rem] text-(--btn-muted) [&_svg]:size-3.5">
          <span className="inline-flex items-center gap-1.5">
            <ClockIcon aria-hidden />
            {shortTime(minutes * 60)}
          </span>
          {zone && (
            <span className="inline-flex items-center gap-1.5">
              <GlobeIcon aria-hidden />
              {zone}
            </span>
          )}
        </p>
        {over}
      </div>
      {body?.(picked, pick, halves) ?? (
        <div className="@xl:grid @xl:grid-cols-[auto_minmax(0,1fr)]">
          <div className="grid justify-items-center p-3 @xl:border-e @xl:border-(--btn-line)">
            <Calendar
              {...looks}
              variant="plain"
              locale={locale}
              value={day}
              min={days[0]?.day}
              max={last && monthEnd(last)}
              unavailable={(each) => !open.some((other) => other.day === each)}
              onValueChange={(next) => {
                if (!next) return;
                setDayShown(next);
                if (picked && dayIn(picked) !== next) setPicked(null);
              }}
            />
          </div>
          <div className="min-w-0 border-t border-(--btn-line) p-4 @xl:border-t-0">
            <p aria-live="polite" className="mb-3 font-medium">
              {day ? nameDay(day, locale) : "No day is open"}
            </p>
            {day && times.length > 0 ? (
              <Times
                day={day}
                times={times}
                picked={picked}
                onPick={pick}
                halves={halves}
                looks={looks}
                label={`Times on ${nameDay(day, locale)}`}
              />
            ) : (
              <p className="py-6 text-center text-(--btn-muted)">{empty}</p>
            )}
          </div>
        </div>
      )}
      {(onBook || picked) && (
        <div className="flex min-h-13 flex-wrap items-center gap-3 border-t border-(--btn-line) py-2.5 ps-4 pe-2.5">
          <p
            role="status"
            className={cn("min-w-0 flex-1", !picked && "text-(--btn-muted)", state === "failed" && "text-(--btn-red)")}
          >
            {state === "failed"
              ? "That did not work. Try again, or pick another time."
              : picked
                ? `${nameDay(dayIn(picked), locale)}, ${written(picked)} to ${written(moveWhen(picked, minutes))}`
                : "Pick a time"}
          </p>
          {onBook && (
            <Button {...looks} size="small" disabled={!picked} busy={state === "busy"} onClick={book}>
              {bookLabel}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
