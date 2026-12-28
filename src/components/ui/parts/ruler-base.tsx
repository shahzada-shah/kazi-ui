"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { pull } from "@/lib/pull";
import { fact, sizes, useStill } from "./button-parts";
import type { ButtonSize } from "./button-props";
import { dress } from "./dress";

export type RulerBaseProps = Omit<ComponentProps<"div">, "children" | "defaultValue"> &
  Look & {
    /** What it sets. */
    label?: string;
    /** The least it can be. */
    min?: number;
    /** The most it can be. */
    max?: number;
    /** From one line to the next. */
    step?: number;
    /** Writes a value, such as `(kg) => kg + " kg"`. */
    format?: (value: number) => string;
    /** The room between two lines, in pixels. */
    spacing?: number;
    /** How large it is. */
    size?: ButtonSize;
    /** Dims it and takes no input. */
    disabled?: boolean;
    /** The name of the value in a form. */
    name?: string;
  };

type Tick = "major" | "middle" | "minor";
export type RulerThumb = { name: string; value: number; min: number; max: number };

export const rulerPlaces = (step: number) => (String(step).split(".")[1] ?? "").length;

/** A scale that runs past a mark in the middle. With two thumbs, the part between them is what is set. */
export function RulerBase({
  label = "Value",
  min = 0,
  max = 100,
  step = 1,
  format = String,
  spacing = 10,
  size = "medium",
  disabled = false,
  name,
  thumbs,
  onThumbs,
  tick,
  head,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: RulerBaseProps & {
  thumbs: readonly RulerThumb[];
  onThumbs: (values: number[]) => void;
  /** How tall the line at this step is, counted from the least. */
  tick?: (index: number) => Tick;
  /** What stands over it. Left out, it is the values. */
  head?: ReactNode;
}) {
  const id = useId();
  const still = useStill(motion);
  const track = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(320);
  const [drag, setDrag] = useState<{ middle: number } | null>(null);
  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const seen = new ResizeObserver(() => setWidth(element.clientWidth || 320));
    seen.observe(element);
    return () => seen.disconnect();
  }, []);

  const values = thumbs.map(({ value }) => value);
  const pair = values.length > 1;
  const middle = drag?.middle ?? (pair ? (values[0] + values[1]) / 2 : values[0]);
  const each = spacing / step;
  const round = (value: number) => Number((min + Math.round((value - min) / step) * step).toFixed(rulerPlaces(step)));
  const keep = (value: number, { min: low, max: high }: { min: number; max: number }) =>
    Math.min(high, Math.max(low, value));
  const count = Math.round((max - min) / step);
  const kindOf = tick ?? ((index: number): Tick => (index % 10 === 0 ? "major" : index % 5 === 0 ? "middle" : "minor"));

  // Only the lines that can be seen.
  const reach = Math.ceil(width / 2 / spacing) + 1;
  const at = Math.round((middle - min) / step);
  const lines = Array.from(
    { length: Math.max(0, Math.min(count, at + reach) - Math.max(0, at - reach) + 1) },
    (_, index) => Math.max(0, at - reach) + index,
  );

  const hold = (event: PointerEvent<HTMLElement>, which: number | null) => {
    if (disabled) return;
    event.stopPropagation();
    const start = values;
    const from = middle;
    track.current?.querySelectorAll<HTMLElement>('[role="slider"]')[which ?? 0]?.focus({ preventScroll: true });
    let last = start.join();
    const say = (next: number[]) => {
      if (next.join() === last) return;
      last = next.join();
      onThumbs(next);
    };
    pull(event, {
      move(x) {
        if (which === null) {
          // The scale goes with the hand, so the value goes the other way.
          const by = keep(-x / each, { min: min - Math.min(...start), max: max - Math.max(...start) });
          setDrag({ middle: from + by });
          const first = round(start[0] + by);
          say(pair ? [first, Number((first + start[1] - start[0]).toFixed(rulerPlaces(step)))] : [first]);
        } else {
          // The scale stays while one end moves over it.
          setDrag({ middle: from });
          say(start.map((value, index) => (index === which ? keep(round(value + x / each), thumbs[which]) : value)));
        }
      },
      end: () => setDrag(null),
    });
  };
  const keys = (event: KeyboardEvent<HTMLElement>, which: number) => {
    const { value, min: low, max: high } = thumbs[which];
    const next = {
      ArrowRight: value + step,
      ArrowUp: value + step,
      ArrowLeft: value - step,
      ArrowDown: value - step,
      PageUp: value + step * 10,
      PageDown: value - step * 10,
      Home: low,
      End: high,
    }[event.key];
    if (next === undefined || disabled) return;
    event.preventDefault();
    const kept = keep(round(next), { min: low, max: high });
    if (kept !== value) onThumbs(values.map((each, index) => (index === which ? kept : each)));
  };
  const x = (value: number) => `calc(50% + ${((value - middle) * each).toFixed(2)}px)`;
  const glide = !still && !drag && "transition-[left] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]";
  return (
    <div
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "w-full min-w-0 text-start",
        sizes[size],
        disabled && "opacity-50",
      )}
    >
      <div className="mb-2 flex items-baseline justify-between gap-4">
        <span id={`${id}-name`} className="text-[0.93em] font-medium tracking-[-0.005em]">
          {label}
        </span>
        <output className={cn("text-(--btn-tone)", fact, "text-[0.93em]")}>
          {head ?? values.map(format).join(" – ")}
        </output>
      </div>
      <div
        ref={track}
        dir="ltr"
        onPointerDown={(event) => hold(event, null)}
        className={cn(
          "relative h-[calc(var(--btn)+1.25rem)] touch-pan-y overflow-clip rounded-[min(0.75rem,var(--btn-corner))] border border-(--btn-line) bg-(--btn-well) select-none",
          !disabled && "cursor-grab active:cursor-grabbing",
        )}
      >
        {/* It fades out where it goes on. */}
        <div
          aria-hidden
          className="absolute inset-0 [mask-image:linear-gradient(to_right,transparent,#000_18%,#000_82%,transparent)]"
        >
          {pair && (
            <span
              className={cn(
                "absolute inset-y-0 bg-(--btn-soft)",
                !still && !drag && "transition-[left,width] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
              )}
              style={{ left: x(values[0]), width: (values[1] - values[0]) * each }}
            />
          )}
          {lines.map((index) => {
            const value = Number((min + index * step).toFixed(rulerPlaces(step)));
            const kind = kindOf(index);
            return (
              <span
                key={index}
                className={cn("absolute top-0 grid justify-items-center gap-1 -translate-x-1/2", glide)}
                style={{ left: x(value) }}
              >
                <span
                  className={cn(
                    "w-px",
                    kind === "major"
                      ? "h-4 bg-(--btn-muted)"
                      : kind === "middle"
                        ? "h-3 bg-(--btn-faint)"
                        : "h-2 bg-(--btn-line)",
                  )}
                />
                {kind === "major" && (
                  <span className={cn("whitespace-nowrap text-(--btn-muted)", fact, "text-[0.6875rem] leading-none")}>
                    {format(value)}
                  </span>
                )}
              </span>
            );
          })}
        </div>
        {thumbs.map((thumb, which) => (
          <span
            key={which}
            role="slider"
            tabIndex={disabled ? -1 : 0}
            aria-label={thumb.name}
            aria-valuenow={thumb.value}
            aria-valuemin={thumb.min}
            aria-valuemax={thumb.max}
            aria-valuetext={format(thumb.value)}
            aria-disabled={disabled || undefined}
            onKeyDown={(event) => keys(event, which)}
            onPointerDown={pair ? (event) => hold(event, which) : undefined}
            className={cn(
              "group/thumb absolute inset-y-0 w-6 -translate-x-1/2 touch-none outline-none",
              pair && "cursor-ew-resize",
              pair && glide,
            )}
            style={{ left: pair ? x(thumb.value) : "50%" }}
          >
            <span
              aria-hidden
              className="absolute inset-y-1.5 left-1/2 w-0.5 -translate-x-1/2 rounded-full bg-(--btn-live) group-focus-visible/thumb:outline-1 group-focus-visible/thumb:outline-offset-2 group-focus-visible/thumb:outline-(--btn-muted) group-focus-visible/thumb:outline-solid"
            />
          </span>
        ))}
      </div>
      {name && !disabled && values.map((value, index) => <input key={index} type="hidden" name={name} value={value} />)}
    </div>
  );
}
