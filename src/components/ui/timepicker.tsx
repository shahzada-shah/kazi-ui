"use client";

import { useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { autofill } from "@/lib/autofill";
import { useFormReset } from "@/hooks/use-form-reset";
import { cn } from "@/lib/cn";
import { halfDays, isTime, readTime, toMinutes, toTime, writeTime } from "./parts/day-time";
import { Field, join, typed } from "./parts/field-parts";
import type { FieldBaseProps } from "./parts/field-props";

export type TimepickerProps = Omit<
  ComponentProps<"input">,
  "size" | "type" | "value" | "defaultValue" | "min" | "max" | "step"
> &
  Omit<FieldBaseProps, "labelAt" | "count" | "onValueChange"> & {
    /** The time as text, `"14:30"`, or null, when you keep it yourself. A Calendar writes its times the same way. */
    value?: string | null;
    /** The time at the start. */
    defaultValue?: string | null;
    /** Runs with a new time, or null once the field is empty. */
    onValueChange?: (time: string | null) => void;
    /** The earliest time. */
    min?: string;
    /** The latest time. */
    max?: string;
    /** How many minutes an arrow key goes. */
    step?: number;
    /** Decides between 2:30 PM and 14:30. */
    locale?: string;
    /** Sets that yourself. */
    hours?: 12 | 24;
    /** Anything at the end, such as a small button. */
    end?: ReactNode;
  };

export function Timepicker({
  value,
  defaultValue = null,
  onValueChange,
  min,
  max,
  step = 15,
  locale = "en-US",
  hours,
  end,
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
  ref,
  onChange,
  onBlur,
  onKeyDown,
  ...props
}: TimepickerProps) {
  const own = useId();
  const base = id ?? own;
  const input = useRef<HTMLInputElement>(null);
  const [kept, setKept] = useState(defaultValue);
  const [draft, setDraft] = useState<string | null>(null);
  const time = value === undefined ? kept : value;
  const halves = hours ? hours === 12 : halfDays(locale);
  useFormReset(input, () => {
    setKept(defaultValue);
    setDraft(null);
  });

  const low = isTime(min) ? toMinutes(min) : 0;
  const high = isTime(max) ? toMinutes(max) : 1439;
  const set = (next: string | null) => {
    setDraft(null);
    const held = next && toTime(Math.min(high, Math.max(low, toMinutes(next))));
    if (held === time) return;
    setKept(held);
    onValueChange?.(held);
  };
  /** Takes what was typed. What is not a time goes back to the last one. */
  const settle = () => {
    if (draft === null) return;
    if (!draft.trim()) return set(null);
    const read = readTime(draft);
    if (read) set(read);
    else setDraft(null);
  };
  const move = (way: number) => {
    const from = (draft && readTime(draft)) || time;
    if (!isTime(from)) return set(toTime(Math.max(low, 540)));
    const minutes = toMinutes(from);
    // On to the next round step.
    const next =
      way > 0 ? Math.floor(minutes / step) * step + step * way : Math.ceil(minutes / step) * step + step * way;
    set(toTime(Math.min(high, Math.max(low, next))));
  };

  return (
    <Field
      id={base}
      text=""
      off={disabled}
      given={{ label, hint, error, variant, size, errorMotion, accent, theme, motion, corners, className, style }}
    >
      <svg
        viewBox="0 0 24 24"
        aria-hidden
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-[1.15em] text-(--btn-muted)"
      >
        <circle cx="12" cy="12" r="8.75" />
        <path d="M12 7.25V12l3 2" />
      </svg>
      <input
        {...autofill(props.autoComplete)}
        aria-label={label ? undefined : "Time"}
        {...props}
        ref={join(input, ref)}
        id={base}
        type="text"
        inputMode={halves ? "text" : "numeric"}
        disabled={disabled}
        readOnly={readOnly}
        placeholder={placeholder ?? (halves ? "9:00 AM" : "09:00")}
        value={draft ?? writeTime(time ?? "", halves)}
        aria-invalid={Boolean(error) || props["aria-invalid"]}
        aria-describedby={
          [props["aria-describedby"], (error || hint) && `${base}-note`].filter(Boolean).join(" ") || undefined
        }
        onChange={(event) => {
          onChange?.(event);
          setDraft(event.target.value);
        }}
        onBlur={(event) => {
          onBlur?.(event);
          settle();
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.defaultPrevented || readOnly) return;
          const way = { ArrowUp: 1, ArrowDown: -1, PageUp: 60 / step, PageDown: -60 / step }[event.key];
          if (way) {
            event.preventDefault();
            move(way);
          } else if (event.key === "Enter" && draft !== null) settle();
          else if (event.key === "Escape" && draft !== null) {
            event.stopPropagation();
            setDraft(null);
          }
        }}
        className={cn(typed, "h-full flex-1 tabular-nums")}
      />
      {name && <input type="hidden" name={name} value={time ?? ""} disabled={disabled} />}
      {end}
    </Field>
  );
}
