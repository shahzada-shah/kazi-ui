"use client";

import { useRef, type ComponentProps, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { pull } from "@/lib/pull";
import { fact } from "./button-parts";
import { dress, panel } from "./dress";

/** A part of a sound, in seconds. */
export type TrimRange = { from: number; to: number };

export type TrimBaseProps = Omit<ComponentProps<"div">, "children" | "defaultValue"> &
  Look & {
    /** How long the sound is, in seconds. */
    duration?: number;
    /** How loud it is along the way, from 0 to 1. Each becomes a bar. */
    levels?: readonly number[];
    /** The part to keep, when you keep it yourself. */
    value?: TrimRange;
    /** The part to keep at the start. Left out, it is all of it. */
    defaultValue?: TrimRange;
    /** Runs while the part changes. */
    onValueChange?: (range: TrimRange) => void;
    /** The shortest part it lets people keep, in seconds. */
    min?: number;
    /** What is cut, for screen readers. */
    label?: string;
    /** The words screen readers hear for the two ends. */
    ends?: readonly [start: string, end: string];
    /** How high the bars are, in pixels. */
    height?: number;
  };

const NONE: readonly number[] = [];
const tenth = (value: number) => Math.round(value * 10) / 10;
/** Seconds with a tenth: `0:04.5`. */
export const writeTenths = (seconds: number) => {
  const all = Math.max(0, Math.round(seconds * 10));
  return `${Math.floor(all / 600)}:${String(Math.floor((all % 600) / 10)).padStart(2, "0")}.${all % 10}`;
};

export function TrimBase({
  duration = 60,
  levels = NONE,
  value,
  defaultValue,
  onValueChange,
  min = 1,
  label = "Sound",
  ends = ["Start", "End"],
  height = 56,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  over,
  foot,
  ...props
}: TrimBaseProps & {
  /** Drawn over the bars. */
  over?: ReactNode;
  /** Stands before the times. */
  foot?: ReactNode;
}) {
  const strip = useRef<HTMLDivElement>(null);
  const [range, setRange] = useKept<TrimRange>(value, defaultValue ?? { from: 0, to: duration }, onValueChange);
  const least = Math.min(min, duration);
  const set = (side: "from" | "to", at: number) => {
    const to =
      side === "from"
        ? Math.min(Math.max(0, at), range.to - least)
        : Math.max(Math.min(duration, at), range.from + least);
    if (tenth(to) !== range[side]) setRange({ ...range, [side]: tenth(to) });
  };
  const rtl = (element: Element) => getComputedStyle(element).direction === "rtl";
  function keys(event: KeyboardEvent<HTMLElement>, side: "from" | "to") {
    const way = rtl(event.currentTarget) ? -1 : 1;
    const step = event.shiftKey ? 1 : 0.1;
    const by = {
      ArrowRight: step * way,
      ArrowLeft: -step * way,
      ArrowUp: step,
      ArrowDown: -step,
      PageUp: 5,
      PageDown: -5,
    }[event.key];
    const to = by !== undefined ? range[side] + by : event.key === "Home" ? 0 : event.key === "End" ? duration : null;
    if (to === null) return;
    event.preventDefault();
    set(side, to);
  }
  function drag(event: PointerEvent<HTMLElement>, side: "from" | "to") {
    const each = duration / (strip.current?.getBoundingClientRect().width || 1);
    const way = rtl(event.currentTarget) ? -1 : 1;
    const start = range[side];
    pull(event, { move: (x) => set(side, start + x * way * each) });
  }
  const part = (at: number) => `${(at / (duration || 1)) * 100}%`;
  const bars = levels.length || 48;
  return (
    <div
      role="group"
      aria-label={label}
      {...props}
      {...dress({ accent, theme, motion, corners, className, style }, "w-full min-w-0 text-start text-sm")}
    >
      <div className={cn(panel, "rounded-[min(0.75rem,var(--btn-corner))] px-4 py-2")}>
        <div ref={strip} className="relative" style={{ height }}>
          <div aria-hidden className="flex size-full items-center gap-px sm:gap-0.5">
            {Array.from({ length: bars }, (_, index) => {
              const middle = ((index + 0.5) / bars) * duration;
              return (
                <span
                  key={index}
                  className={cn(
                    "min-w-0 flex-1 rounded-full bg-(--btn-solid) transition-opacity duration-150",
                    (middle < range.from || middle > range.to) && "opacity-20",
                  )}
                  style={{ height: levels.length ? `${Math.max(4, Math.min(1, levels[index]) * 100)}%` : "4px" }}
                />
              );
            })}
          </div>
          <span
            aria-hidden
            className="pointer-events-none absolute -inset-y-2 border-y border-(--btn-solid)"
            style={{ insetInlineStart: part(range.from), insetInlineEnd: `calc(100% - ${part(range.to)})` }}
          />
          {over}
          {(["from", "to"] as const).map((side) => (
            <span
              key={side}
              role="slider"
              tabIndex={0}
              aria-label={ends[side === "from" ? 0 : 1]}
              aria-valuemin={side === "from" ? 0 : tenth(range.from + least)}
              aria-valuemax={side === "from" ? tenth(range.to - least) : duration}
              aria-valuenow={range[side]}
              aria-valuetext={writeTenths(range[side])}
              onKeyDown={(event) => keys(event, side)}
              onPointerDown={(event) => drag(event, side)}
              className={cn(
                "absolute -inset-y-2 z-1 grid w-3 cursor-ew-resize touch-none place-items-center bg-(--btn-solid) outline-none before:absolute before:inset-y-0 before:-inset-x-2 focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-(--btn-muted) focus-visible:outline-solid",
                side === "from"
                  ? "-translate-x-full rounded-s-[min(0.375rem,var(--btn-corner))] rtl:translate-x-full"
                  : "rounded-e-[min(0.375rem,var(--btn-corner))]",
              )}
              style={{ insetInlineStart: part(range[side]) }}
            >
              <span aria-hidden className="h-3 w-0.5 rounded-full bg-(--btn-on) opacity-60" />
            </span>
          ))}
        </div>
      </div>
      <div className={cn("mt-2.5 flex min-h-5 items-center justify-between gap-4 text-(--btn-muted)", fact)}>
        {foot}
        <span>
          {writeTenths(range.from)} – {writeTenths(range.to)}
        </span>
        <span className="ms-auto text-(--btn-text)">{writeTenths(range.to - range.from)}</span>
      </div>
    </div>
  );
}
