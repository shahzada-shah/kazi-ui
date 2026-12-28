"use client";

import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { fact, useStill } from "./button-parts";
import { dress } from "./dress";
import { AlarmMark, limitPriority, limitState, limitTone, limitWords, type Limits, type LimitState } from "./limits";

export type AnalogBaseProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** The reading. `null` is no reading. */
    value?: number | null;
    /** The least the scale shows. */
    min?: number;
    /** The most the scale shows. */
    max?: number;
    /** What it measures. */
    label?: string;
    /** What it is counted in, such as `°C`. */
    unit?: string;
    /** From where to where it is normal. */
    normal?: readonly [number, number];
    /** Where it stops being normal. */
    limits?: Limits;
    /** What was asked for. */
    setpoint?: number;
    /** Writes a number. */
    format?: (value: number) => string;
    /** Stands up, for a row of readings side by side. */
    upright?: boolean;
    /** How long the scale is when it stands up, in pixels. */
    height?: number;
    /** What the states are called. */
    words?: Partial<Record<LimitState, string>>;
  };

const plain = (value: number) => value.toLocaleString("en-US");
const NONE: Limits = {};

export function AnalogBase({
  value = null,
  min = 0,
  max = 100,
  label = "Reading",
  unit = "",
  normal,
  limits = NONE,
  setpoint,
  format = plain,
  upright = false,
  height = 160,
  words,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  extra,
  foot,
  says,
  ...props
}: AnalogBaseProps & {
  /** Drawn on the scale. It gets the place of a value, as a style. */
  extra?: (place: (value: number) => CSSProperties, part: (value: number) => number) => ReactNode;
  /** Under the scale. */
  foot?: ReactNode;
  /** Added to what a screen reader hears. */
  says?: string;
}) {
  const still = useStill(motion);
  const state = limitState(value, limits);
  const names = { ...limitWords, ...words };
  const priority = limitPriority(state);
  const part = (at: number) => Math.min(1, Math.max(0, (at - min) / (max - min || 1))) * 100;
  const place = (at: number): CSSProperties =>
    upright ? { bottom: `${part(at)}%` } : { insetInlineStart: `${part(at)}%` };
  const write = (at: number) => `${format(at)}${unit && ` ${unit}`}`;
  const lines = (["lowLow", "low", "high", "highHigh"] as const).flatMap((name) =>
    limits[name] === undefined ? [] : [{ name, at: limits[name] }],
  );
  const known = value !== null && state !== "none";
  const said = [
    known ? write(value) : names.none,
    known && state !== "normal" && names[state],
    known && setpoint !== undefined && `asked for ${write(setpoint)}`,
    says,
  ]
    .filter(Boolean)
    .join(", ");
  const scale = (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={known ? Math.min(max, Math.max(min, value)) : min}
      aria-valuetext={said}
      className={cn("relative", upright ? "w-6 shrink-0" : "h-6 w-full")}
      style={upright ? { height } : undefined}
    >
      <span
        aria-hidden
        className={cn(
          "absolute rounded-[2px] bg-(--btn-soft)",
          !known && "border border-dashed border-(--btn-line) bg-transparent",
          upright ? "inset-y-0 start-0 w-2" : "inset-x-0 bottom-0 h-2",
        )}
      />
      {normal && known && (
        <span
          aria-hidden
          className={cn("absolute bg-(--btn-on-soft)", upright ? "start-0 w-2" : "bottom-0 h-2")}
          style={{
            ...place(normal[0]),
            [upright ? "height" : "width"]: `${Math.max(0, part(normal[1]) - part(normal[0]))}%`,
          }}
        />
      )}
      {lines.map(({ name, at }) => (
        <span
          key={name}
          aria-hidden
          className={cn(
            "absolute",
            state === name ? cn("bg-current", limitTone[name]) : "bg-(--btn-muted)",
            upright ? "start-0 h-px w-3" : "bottom-0 h-3 w-px",
          )}
          style={place(at)}
        />
      ))}
      {known && extra?.(place, part)}
      {setpoint !== undefined && (
        <span
          aria-hidden
          className={cn(
            "absolute size-[7px] rotate-45 border border-(--btn-live) bg-(--btn-panel)",
            upright ? "start-[0.5px] translate-y-1/2" : "bottom-[0.5px] -translate-x-1/2 rtl:translate-x-1/2",
          )}
          style={place(setpoint)}
        />
      )}
      {known && (
        <span
          aria-hidden
          className={cn(
            "absolute",
            limitTone[state],
            upright ? "start-3 translate-y-1/2 rtl:-scale-x-100" : "bottom-3 -translate-x-1/2 rtl:translate-x-1/2",
            !still && "transition-[inset-inline-start,bottom] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
          )}
          style={place(value)}
        >
          <svg width="11" height="11" viewBox="0 0 10 10" className="block" fill="currentColor">
            <path d={upright ? "M0 5L9 0.5V9.5Z" : "M5 10L0.5 1H9.5Z"} />
          </svg>
        </span>
      )}
    </div>
  );
  const figure = (
    <span className="flex items-baseline gap-1">
      <span
        className={cn("text-lg leading-none font-medium tracking-[-0.02em] tabular-nums", limitTone[state])}
        aria-hidden
      >
        {known ? format(value) : "–"}
      </span>
      {unit && (
        <span aria-hidden className={cn("text-(--btn-muted)", fact)}>
          {unit}
        </span>
      )}
    </span>
  );
  // Its place is kept, so nothing moves when it turns up.
  const tag = (
    <span aria-hidden className={cn("flex min-h-5 items-center gap-1.5 text-[0.8125rem]", limitTone[state])}>
      {priority && <AlarmMark priority={priority} className="size-3" />}
      {(priority || state === "none") && names[state]}
    </span>
  );
  return (
    <div
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "min-w-0 text-start text-sm",
        upright ? "inline-flex items-stretch gap-3" : "w-full",
      )}
    >
      {upright ? (
        <>
          {scale}
          <div className="flex min-w-16 flex-col">
            <span aria-hidden className="font-medium">
              {label}
            </span>
            <span className="mt-1.5">{figure}</span>
            <span className="mt-1">{tag}</span>
            {foot}
          </div>
        </>
      ) : (
        <>
          <div className="flex items-baseline gap-3">
            <span aria-hidden className="min-w-0 flex-1 truncate font-medium">
              {label}
            </span>
            {tag}
            {figure}
          </div>
          <div className="mt-1 px-1.5">{scale}</div>
          <div aria-hidden className={cn("mt-1.5 flex justify-between text-(--btn-muted)", fact)}>
            <span>{format(min)}</span>
            <span>{format(max)}</span>
          </div>
          {foot}
        </>
      )}
    </div>
  );
}
