"use client";

import { useId, useRef, type ComponentProps, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { pull } from "@/lib/pull";
import { sizes, useStill } from "./parts/button-parts";
import type { ButtonSize } from "./parts/button-props";
import { dress } from "./parts/dress";

export type EffortLevel = {
  value: string;
  /** What it is called. */
  label: string;
  /** What it means, in a line. It shows while this one is chosen. */
  note?: ReactNode;
};
export type EffortSliderProps = Omit<ComponentProps<"div">, "children" | "defaultValue"> &
  Look & {
    /** What it sets. */
    label?: string;
    /** The stops, from the least to the most. */
    levels?: readonly EffortLevel[];
    /** The one that is chosen, when you keep it yourself. */
    value?: string;
    /** The one that is chosen at the start. */
    defaultValue?: string;
    /** Runs with the one someone chose. */
    onValueChange?: (value: string) => void;
    /** What the two ends mean, such as `["Faster", "Smarter"]`. */
    ends?: readonly [string, string];
    /** How large it is. */
    size?: ButtonSize;
    /** The name of the value in a form. */
    name?: string;
    /** Dims it and takes no input. */
    disabled?: boolean;
  };

const LEVELS: readonly EffortLevel[] = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
];

export function EffortSlider({
  label = "Effort",
  levels = LEVELS,
  value,
  defaultValue,
  onValueChange,
  ends,
  size = "medium",
  name,
  disabled = false,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: EffortSliderProps) {
  const id = useId();
  const still = useStill(motion);
  const track = useRef<HTMLDivElement>(null);
  const middle = levels[Math.floor((levels.length - 1) / 2)]?.value ?? "";
  const [kept, setKept] = useKept(value, defaultValue ?? middle, onValueChange);
  const at = Math.max(
    0,
    levels.findIndex((level) => level.value === kept),
  );
  const last = Math.max(1, levels.length - 1);
  const go = (index: number) => {
    const next = levels[Math.min(levels.length - 1, Math.max(0, index))];
    if (next && next.value !== kept && !disabled) setKept(next.value);
  };
  function press(event: PointerEvent<HTMLDivElement>) {
    const box = track.current?.getBoundingClientRect();
    if (disabled || !box) return;
    const turned = getComputedStyle(event.currentTarget).direction === "rtl";
    const knob = 28;
    const find = (x: number) => {
      const part = (x - box.left - knob / 2) / (box.width - knob || 1);
      return Math.round((turned ? 1 - part : part) * last);
    };
    let now = find(event.clientX);
    go(now);
    pull(event, {
      move(_, __, moved) {
        const next = find(moved.clientX);
        if (next === now) return;
        now = next;
        go(next);
      },
    });
  }
  function keys(event: KeyboardEvent<HTMLElement>) {
    const turned = getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1;
    const next = {
      ArrowRight: at + turned,
      ArrowLeft: at - turned,
      ArrowUp: at + 1,
      ArrowDown: at - 1,
      Home: 0,
      End: levels.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    go(next);
  }
  // The knob stays inside the track, so its middle goes from half of it to half of it before the end.
  const place = (index: number) => `calc(0.875rem + (100% - 1.75rem) * ${index / last})`;
  const glide = !still && "transition-[inset-inline-start,width] duration-260 ease-[cubic-bezier(0.22,1,0.36,1)]";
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
      <div className="mb-2.5 flex items-baseline justify-between gap-4">
        <span id={id} className="text-[0.93em] font-medium tracking-[-0.005em]">
          {label}
        </span>
        <span aria-hidden className="text-[0.93em]">
          {levels[at]?.label}
        </span>
      </div>
      <div
        ref={track}
        onPointerDown={press}
        className="relative h-7 touch-pan-y rounded-[min(0.875rem,var(--btn-corner))] bg-(--btn-soft-hover) select-none"
      >
        <span
          aria-hidden
          className={cn("absolute inset-y-0 start-0 rounded-[inherit] bg-(--btn-live)", glide)}
          style={{ width: `calc(${place(at)} + 0.875rem)` }}
        />
        {levels.map((level, index) => (
          <span
            key={level.value}
            aria-hidden
            className={cn(
              "absolute top-1/2 size-1 -translate-1/2 rounded-full rtl:translate-x-1/2",
              index < at ? "bg-(--btn-on)/50" : "bg-(--btn-faint)",
            )}
            style={{ insetInlineStart: place(index) }}
          />
        ))}
        <span
          role="slider"
          tabIndex={disabled ? -1 : 0}
          aria-labelledby={id}
          aria-valuemin={0}
          aria-valuemax={Math.max(0, levels.length - 1)}
          aria-valuenow={at}
          aria-valuetext={levels[at]?.label}
          aria-describedby={`${id}-note`}
          aria-disabled={disabled || undefined}
          onKeyDown={keys}
          className={cn(
            "absolute top-1/2 size-[1.375rem] -translate-1/2 rounded-[min(9999px,max(0px,calc(var(--btn-corner)-3px)))] bg-(--btn-on) outline-none rtl:translate-x-1/2",
            "focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-(--btn-muted) focus-visible:outline-solid",
            glide,
          )}
          style={{ insetInlineStart: place(at) }}
        />
      </div>
      {ends && (
        <div aria-hidden className="mt-1.5 flex justify-between gap-4 text-[0.8125rem] text-(--btn-muted)">
          <span>{ends[0]}</span>
          <span>{ends[1]}</span>
        </div>
      )}
      {/* All notes hold their room, so nothing under it moves. */}
      <div id={`${id}-note`} className="mt-2 grid text-[0.8125rem] text-pretty text-(--btn-muted) empty:hidden">
        {levels.some(({ note }) => note) &&
          levels.map((level, index) => (
            <span
              key={level.value}
              className={cn(
                "col-start-1 row-start-1",
                !still && "transition-opacity duration-200",
                index !== at && "invisible opacity-0",
              )}
            >
              {level.note}
            </span>
          ))}
      </div>
      {name && !disabled && <input type="hidden" name={name} value={kept} />}
    </div>
  );
}
