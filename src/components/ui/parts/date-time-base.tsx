"use client";

import { useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { autofill } from "@/lib/autofill";
import { useFormReset } from "@/hooks/use-form-reset";
import { useKept } from "@/hooks/use-kept";
import { useToday } from "@/hooks/use-today";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Calendar } from "../calendar";
import { addDays, readDay, sayDay, tidy } from "../calendar-dates";
import { useStill } from "./button-parts";
import { halfDays, isTime, readTime, toMinutes, toTime, writeTime } from "./day-time";
import { dress } from "./dress";
import { Field, fieldButton, typed } from "./field-parts";
import type { FieldBaseProps } from "./field-props";
import { popupShape, usePopup } from "./popup";
import { CalendarIcon, CloseIcon } from "./signs";
import { Timepicker } from "../timepicker";

/* A day and a time in one field. A value is text, `"2026-06-24T14:30"`, the same as in Calendar. */

export type WhenProps = Omit<
  ComponentProps<"input">,
  "size" | "type" | "value" | "defaultValue" | "min" | "max" | "step" | "onChange"
> &
  Omit<FieldBaseProps, "labelAt" | "count" | "onValueChange"> & {
    /** The earliest day and time, such as `"2026-06-24T09:00"`. */
    min?: string;
    /** The latest day and time. */
    max?: string;
    /** Days that cannot be picked. */
    unavailable?: (day: string) => boolean;
    /** How many minutes an arrow key goes. */
    step?: number;
    /** The time a day gets when none is given. */
    time?: string;
    /** The language, which also decides between 2:30 PM and 14:30. */
    locale?: string;
    /** Sets that yourself. */
    hours?: 12 | 24;
    /** Its own words, for another language. */
    words?: Partial<WhenWords>;
  };
export type WhenWords = { open: string; clear: string; time: string; starts: string; ends: string };
export const whenWords: WhenWords = {
  open: "Open the calendar",
  clear: "Clear",
  time: "Time",
  starts: "Starts",
  ends: "Ends",
};

export const dayIn = (when: string) => when.slice(0, 10);
export const timeIn = (when: string) => when.slice(11, 16);
export const joinWhen = (day: string, time: string) => `${day}T${time}`;
/** Moves it by so many minutes, over midnight too. */
export function moveWhen(when: string, minutes: number) {
  const at = toMinutes(timeIn(when)) + minutes;
  return joinWhen(addDays(dayIn(when), Math.floor(at / 1440)), toTime(at));
}
export const holdWhen = (when: string, min?: string, max?: string) =>
  min && when < min ? min : max && when > max ? max : when;
export const sayWhen = (when: string | null, locale: string, halves: boolean) =>
  when ? `${sayDay(dayIn(when), locale)}, ${writeTime(timeIn(when), halves)}` : "";

const near: Record<string, number> = { today: 0, tomorrow: 1, yesterday: -1 };
/** Reads "jun 24 2:30 pm", "tomorrow at 9" or only one of the two. What is missing comes from `now`. */
export function readWhen(
  said: string,
  { today, locale, now, time }: { today: string; locale: string; now: string | null; time: string },
): string | null {
  const text = tidy(said).replace(/ (?:at|@) /g, " ");
  if (!text) return null;
  const day = (words: string) => (words in near ? addDays(today, near[words]) : readDay(words, { today, locale }));
  const iso = /^(\d{4}-\d{2}-\d{2})[t ](\d{2}:\d{2})$/.exec(text);
  if (iso) return day(iso[1]) && isTime(iso[2]) ? joinWhen(iso[1], iso[2]) : null;
  const words = text.split(" ");
  const kept = now ? timeIn(now) : time;
  const whole = day(text);
  // "14:30" and "9 pm" are times. "24" is a day.
  if (whole) return joinWhen(whole, kept);
  for (let cut = words.length - 1; cut > 0; cut--) {
    const [first, last] = [day(words.slice(0, cut).join(" ")), readTime(words.slice(cut).join(" "))];
    if (first && last) return joinWhen(first, last);
  }
  const only = readTime(text);
  return only && joinWhen(now ? dayIn(now) : today, only);
}

type FieldGiven = Omit<WhenProps, "min" | "max" | "unavailable" | "step" | "time" | "hours" | "locale" | "words">;

/** The field that says it and can be typed in, and the panel under it. */
export function WhenField({
  says,
  onRead,
  onStep,
  onClear,
  panel,
  words,
  send,
  label,
  hint,
  error,
  variant,
  size,
  errorMotion,
  placeholder,
  name,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  id,
  disabled,
  readOnly,
  onBlur,
  onKeyDown,
  onBack,
  ...props
}: Omit<FieldGiven, "ref"> & {
  /** What it says when nobody types. */
  says: string;
  /** Takes what was typed. False when it means nothing. */
  onRead: (text: string) => boolean;
  /** Moves it by minutes. */
  onStep?: (steps: { days?: number; steps?: number }) => void;
  onClear: () => void;
  panel: (looks: Look) => ReactNode;
  words: WhenWords;
  /** What a form gets. */
  send: string;
  /** Runs when the form is put back. */
  onBack: () => void;
}) {
  const own = useId();
  const base = id ?? own;
  const all = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const float = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState<string | null>(null);
  const [unread, setUnread] = useState(false);
  const [open, setOpen] = useState(false);
  const still = useStill(motion);
  const looks = { accent, theme, motion, corners };
  usePopup(all, float, { spot: input, open, onClose: () => setOpen(false), align: "start" });
  useFormReset(input, () => {
    setDraft(null);
    onBack();
  });
  const settle = () => {
    if (draft === null) return true;
    if (!draft.trim()) onClear();
    else if (!onRead(draft)) {
      setUnread(true);
      return false;
    }
    setDraft(null);
    setUnread(false);
    return true;
  };
  const reveal = (inside = false) => {
    setOpen(true);
    if (inside)
      requestAnimationFrame(() =>
        float.current
          ?.querySelector<HTMLElement>('[data-page="now"] [data-day][tabindex="0"], [data-day][tabindex="0"], input')
          ?.focus({ preventScroll: true }),
      );
  };
  return (
    <div data-kazi="" ref={all} className="w-full min-w-0">
      <Field
        id={base}
        text=""
        off={disabled}
        given={{ label, hint, error, variant, size, errorMotion, ...looks, className, style }}
      >
        <button
          type="button"
          tabIndex={-1}
          aria-label={words.open}
          disabled={disabled || readOnly}
          onClick={() => {
            if (open) return setOpen(false);
            reveal();
            input.current?.focus({ preventScroll: true });
          }}
          className="flex cursor-pointer text-(--btn-muted) outline-none [&_svg]:size-[1.15em]"
        >
          <CalendarIcon />
        </button>
        <input
          {...autofill(props.autoComplete)}
          aria-label={label ? undefined : "Day and time"}
          {...props}
          ref={input}
          id={base}
          type="text"
          spellCheck={false}
          role="combobox"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={`${base}-panel`}
          disabled={disabled}
          readOnly={readOnly}
          placeholder={placeholder}
          value={draft ?? says}
          aria-invalid={Boolean(error) || unread || undefined}
          aria-describedby={
            [props["aria-describedby"], (error || hint) && `${base}-note`].filter(Boolean).join(" ") || undefined
          }
          onChange={(event) => {
            setUnread(false);
            setDraft(event.target.value);
          }}
          onBlur={(event) => {
            onBlur?.(event);
            // What means nothing goes back to what it was.
            if (!settle()) {
              setDraft(null);
              setUnread(false);
            }
          }}
          onKeyDown={(event) => {
            onKeyDown?.(event);
            if (event.defaultPrevented || readOnly) return;
            if (event.key === "ArrowDown" && (event.altKey || !onStep)) {
              event.preventDefault();
              settle();
              reveal(true);
            } else if (onStep && ["ArrowUp", "ArrowDown", "PageUp", "PageDown"].includes(event.key)) {
              event.preventDefault();
              settle();
              const way = event.key.endsWith("Up") ? 1 : -1;
              onStep(event.key.startsWith("Page") ? { days: way } : { steps: way });
            } else if (event.key === "Enter" && draft !== null) {
              event.preventDefault();
              if (!settle() && !still)
                input.current
                  ?.closest("[data-box]")
                  ?.animate({ translate: ["0", "-5px", "4px", "-2px", "0"] }, { duration: 260, easing: "ease-out" });
            } else if (event.key === "Escape" && draft !== null) {
              event.stopPropagation();
              setDraft(null);
              setUnread(false);
            }
          }}
          className={cn(typed, "h-full flex-1 truncate tabular-nums")}
        />
        {says && !readOnly && (
          <button
            type="button"
            tabIndex={-1}
            aria-label={words.clear}
            disabled={disabled}
            onClick={() => {
              setDraft(null);
              setUnread(false);
              onClear();
              input.current?.focus({ preventScroll: true });
            }}
            className={cn(
              fieldButton,
              "opacity-0 transition-opacity group-focus-within/box:opacity-100 group-hover/box:opacity-100 pointer-coarse:opacity-100",
            )}
          >
            <CloseIcon className="size-3.5" />
          </button>
        )}
      </Field>
      <div
        ref={float}
        id={`${base}-panel`}
        popover="manual"
        role="dialog"
        aria-label={label ?? words.open}
        tabIndex={-1}
        {...dress(looks, popupShape(still), "p-4")}
      >
        {open && panel(looks)}
      </div>
      {name && <input type="hidden" name={name} value={send} disabled={disabled} />}
    </div>
  );
}

/** What both kinds need to know: how it is written, and what day it is. */
export function useWhen({
  locale = "en-US",
  hours,
  step = 15,
  time = "09:00",
  min,
  max,
  words,
}: Pick<WhenProps, "locale" | "hours" | "step" | "time" | "min" | "max" | "words">) {
  const today = useToday();
  const halves = hours ? hours === 12 : halfDays(locale);
  return {
    today,
    locale,
    halves,
    words: { ...whenWords, ...words },
    say: (when: string | null) => sayWhen(when, locale, halves),
    read: (text: string, now: string | null) => (today ? readWhen(text, { today, locale, now, time }) : null),
    hold: (when: string) => holdWhen(when, min, max),
    /** On to the next round step, or by whole days. */
    move(when: string | null, { days = 0, steps = 0 }: { days?: number; steps?: number }) {
      if (!when) return today ? joinWhen(today, time) : null;
      if (days) return moveWhen(when, days * 1440);
      const past = toMinutes(timeIn(when)) % step;
      return moveWhen(when, steps > 0 ? step - past : past ? -past : -step);
    },
  };
}

export type DateTimeBaseProps = Omit<WhenProps, "ref"> & {
  /** The day and the time as text, `"2026-06-24T14:30"`, or null, when you keep it yourself. */
  value?: string | null;
  /** The day and the time at the start. */
  defaultValue?: string | null;
  /** Runs with a new day or time, or null once the field is empty. */
  onValueChange?: (value: string | null) => void;
};

/** One moment. `foot` stands under the time, and gets the looks. */
export function DateTimeBase({
  value,
  defaultValue = null,
  onValueChange,
  min,
  max,
  unavailable,
  step = 15,
  time = "09:00",
  locale,
  hours,
  words: given,
  foot,
  ...props
}: DateTimeBaseProps & {
  foot?: (looks: Look) => ReactNode;
}) {
  const when = useWhen({ locale, hours, step, time, min, max, words: given });
  const [now, setNow] = useKept<string | null>(value, defaultValue, onValueChange);
  const allowed = (next: string) => !unavailable?.(dayIn(next));
  const set = (next: string | null) => {
    const held = next && when.hold(next);
    if (held !== now && (!held || allowed(held))) setNow(held);
  };
  const day = now && dayIn(now);
  return (
    <WhenField
      {...props}
      placeholder={props.placeholder ?? (when.halves ? "Jun 24, 9:00 AM" : "Jun 24, 09:00")}
      words={when.words}
      says={when.say(now)}
      send={now ?? ""}
      onBack={() => setNow(defaultValue)}
      onClear={() => set(null)}
      onStep={(by) => set(when.move(now, by))}
      onRead={(text) => {
        const read = when.read(text, now);
        if (!read || !allowed(when.hold(read))) return false;
        set(read);
        return true;
      }}
      panel={(looks) => (
        <>
          <Calendar
            {...looks}
            variant="plain"
            locale={when.locale}
            label={props.label}
            value={day}
            defaultMonth={day ?? undefined}
            min={min && dayIn(min)}
            max={max && dayIn(max)}
            unavailable={unavailable}
            onValueChange={(next) => next && set(joinWhen(next, now ? timeIn(now) : time))}
          />
          <WhenTime
            {...{ when, looks, min, max, step, day }}
            label={when.words.time}
            value={now}
            onValueChange={(next) => set(joinWhen(day ?? when.today, next))}
          />
          {foot?.(looks)}
        </>
      )}
    />
  );
}

/** The time under the days. On the first and the last day, it has an end too. */
export function WhenTime({
  when,
  day,
  value,
  label,
  min,
  max,
  step,
  looks,
  onValueChange,
}: {
  when: ReturnType<typeof useWhen>;
  day: string | null;
  value: string | null;
  label: string;
  min?: string;
  max?: string;
  step?: number;
  looks: Look;
  onValueChange: (time: string) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 border-t border-(--btn-line) pt-3 not-first:mt-3">
      <span aria-hidden className="text-(--btn-muted)">
        {label}
      </span>
      <Timepicker
        {...looks}
        size="small"
        aria-label={label}
        className="w-32"
        locale={when.locale}
        hours={when.halves ? 12 : 24}
        step={step}
        value={value && timeIn(value)}
        min={day && min && dayIn(min) === day ? timeIn(min) : undefined}
        max={day && max && dayIn(max) === day ? timeIn(max) : undefined}
        onValueChange={(time) => time && onValueChange(time)}
      />
    </div>
  );
}
