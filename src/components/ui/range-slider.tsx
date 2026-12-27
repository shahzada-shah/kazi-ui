"use client";

import { useId, useRef, useState, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { useFormReset } from "@/hooks/use-form-reset";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { fact } from "./parts/button-parts";
import type { ButtonSize } from "./parts/button-props";
import { join } from "./parts/field-parts";
import { dress } from "./parts/dress";

export type RangeSliderProps = Omit<ComponentProps<"input">, "size" | "type" | "value" | "defaultValue"> &
  Look & {
    /** What it sets. */
    label?: string;
    /** A line under it that helps. */
    hint?: ReactNode;
    /** What is wrong with it. It takes the place of the hint, and is read out. */
    error?: ReactNode;
    /** Where it stands, when you keep it yourself. */
    value?: number;
    /** Where it stands at the start. Left out, it is in the middle. */
    defaultValue?: number;
    /** Runs while it moves. */
    onValueChange?: (value: number) => void;
    /** The least it can be. */
    min?: number;
    /** The most it can be. */
    max?: number;
    /** How far one press of an arrow key goes. */
    step?: number;
    /** How large it is. */
    size?: ButtonSize;
    /** Writes the value, such as `(value) => value + "%"`. A screen reader says it the same way. */
    format?: (value: number) => string;
    /** Leaves out the value across from the label. */
    hideValue?: boolean;
  };

const sizes = {
  small: "text-[0.8125rem] [--thumb:0.875rem] [--track:0.1875rem]",
  medium: "text-sm [--thumb:1.125rem] [--track:0.25rem]",
  large: "text-base [--thumb:1.375rem] [--track:0.375rem]",
};

export function RangeSlider({
  label,
  hint,
  error,
  value,
  defaultValue,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  size = "medium",
  format = String,
  hideValue = false,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  id,
  disabled,
  onChange,
  ref,
  ...props
}: RangeSliderProps) {
  const own = useId();
  const name = id ?? own;
  const input = useRef<HTMLInputElement>(null);
  const start = defaultValue ?? min + Math.round((max - min) / 2 / step) * step;
  const [kept, setKept] = useState(start);
  useFormReset(input, () => setKept(start));
  const at = Math.min(max, Math.max(min, value ?? kept));
  const part = max > min ? (at - min) / (max - min) : 0;
  const note = error || hint;
  return (
    <div
      {...dress(
        { accent, theme, motion, corners, className, style },
        "w-full min-w-0 text-start",
        sizes[size],
        disabled && "opacity-50",
      )}
    >
      {(label || !hideValue) && (
        <div className="mb-1.5 flex items-baseline justify-between gap-3 leading-tight">
          {label ? (
            <label htmlFor={name} className="text-[0.93em] font-medium">
              {label}
            </label>
          ) : (
            <span />
          )}
          {!hideValue && (
            <output htmlFor={name} className={cn(fact, "text-[0.9em]")}>
              {format(at)}
            </output>
          )}
        </div>
      )}
      <div className="group/slider relative flex h-6 items-center" style={{ "--part": part } as CSSProperties}>
        <span aria-hidden className="h-(--track) w-full overflow-hidden rounded-(--btn-corner) bg-(--btn-on-soft)">
          <span
            className={cn("block h-full bg-(--btn-solid)", error && "bg-(--btn-red)")}
            style={{ width: "calc(var(--thumb) / 2 + var(--part) * (100% - var(--thumb)))" }}
          />
        </span>
        {/* The real slider, for the pointer, the keys and screen readers. */}
        <input
          aria-label={label ? undefined : "Value"}
          {...props}
          ref={join(input, ref)}
          id={name}
          type="range"
          min={min}
          max={max}
          step={step}
          value={at}
          disabled={disabled}
          aria-valuetext={format === String ? undefined : format(at)}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={note ? `${name}-note` : undefined}
          onChange={(event) => {
            onChange?.(event);
            setKept(Number(event.target.value));
            onValueChange?.(Number(event.target.value));
          }}
          className="peer absolute inset-0 z-1 m-0 size-full cursor-pointer touch-pan-y appearance-none opacity-0 disabled:cursor-default [&::-moz-range-thumb]:size-(--thumb) [&::-moz-range-thumb]:border-0 [&::-webkit-slider-thumb]:size-(--thumb) [&::-webkit-slider-thumb]:appearance-none"
        />
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute size-(--thumb) rounded-(--btn-corner) border bg-(--btn-panel) transition-[scale] duration-150",
            error ? "border-(--btn-red)" : "border-(--btn-solid)",
            "peer-focus-visible:outline-1 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-solid peer-focus-visible:outline-(--btn-muted) peer-active:scale-90 motion-reduce:transition-none",
          )}
          style={{ insetInlineStart: "calc(var(--part) * (100% - var(--thumb)))" }}
        />
      </div>
      {note && (
        <p
          id={`${name}-note`}
          aria-live="polite"
          className={cn(
            "pt-1 text-[0.8125rem] leading-snug text-pretty",
            error ? "text-(--btn-red)" : "text-(--btn-muted)",
          )}
        >
          {note}
        </p>
      )}
    </div>
  );
}
