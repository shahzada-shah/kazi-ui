"use client";

import { useState, type ComponentProps, type KeyboardEvent, type PointerEvent } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { pull } from "@/lib/pull";
import { fact, line, useStill } from "./parts/button-parts";
import { dress } from "./parts/dress";

export type ScrubberStop = {
  /** What it is called, such as `2024`. */
  value: string;
  /** How much there is. Its line is taller when there is more. */
  count?: number;
};
export type YearScrubberProps = Omit<ComponentProps<"div">, "children" | "defaultValue"> &
  Look & {
    /** The years, or anything else in order, oldest first. */
    stops?: readonly ScrubberStop[];
    /** What it goes through. */
    label?: string;
    /** The one it is at, when you keep it yourself. */
    value?: string;
    /** The one it is at in the beginning. Left out, it is the last. */
    defaultValue?: string;
    /** Runs with each one it comes to. */
    onValueChange?: (value: string) => void;
    /** Names what is counted, such as `(count) => count + " photos"`. */
    format?: (count: number) => string;
    /** How high the lines may get, in pixels. */
    height?: number;
  };

const NONE: readonly ScrubberStop[] = [];
const plain = (count: number) => count.toLocaleString("en-US");

export function YearScrubber({
  stops = NONE,
  label = "Year",
  value,
  defaultValue,
  onValueChange,
  format = plain,
  height = 48,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: YearScrubberProps) {
  const still = useStill(motion);
  const [kept, setKept] = useKept(value, defaultValue ?? stops[stops.length - 1]?.value ?? "", onValueChange);
  const [near, setNear] = useState<number | null>(null);
  const at = Math.max(
    0,
    stops.findIndex((stop) => stop.value === kept),
  );
  const now = stops[at];
  const most = Math.max(1, ...stops.map(({ count = 0 }) => count));
  const counted = stops.some(({ count }) => count !== undefined);
  const go = (index: number) => {
    const next = stops[Math.max(0, Math.min(stops.length - 1, index))];
    if (next && next.value !== kept) setKept(next.value);
  };
  const find = (element: HTMLElement, x: number) => {
    const box = element.getBoundingClientRect();
    return Math.max(0, Math.min(stops.length - 1, Math.floor(((x - box.left) / (box.width || 1)) * stops.length)));
  };
  function press(event: PointerEvent<HTMLElement>) {
    const element = event.currentTarget;
    const start = find(element, event.clientX);
    go(start);
    setNear(start);
    pull(event, {
      move(_, __, moved) {
        const index = find(element, moved.clientX);
        setNear(index);
        go(index);
      },
      end: () => setNear(null),
    });
  }
  function keys(event: KeyboardEvent<HTMLElement>) {
    const next = {
      ArrowLeft: at - 1,
      ArrowDown: at - 1,
      ArrowRight: at + 1,
      ArrowUp: at + 1,
      PageDown: at - 5,
      PageUp: at + 5,
      Home: 0,
      End: stops.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    go(next);
  }
  // Lines rise near the pointer, and fall off to both sides.
  const rise = (index: number) => {
    const { count } = stops[index];
    const own = counted ? 0.22 + 0.5 * ((count ?? 0) / most) : 0.4;
    const from = near ?? at;
    const lift = Math.max(0, 1 - Math.abs(index - from) / (near === null ? 1 : 3));
    return Math.min(1, own + (1 - own) * lift * lift);
  };
  const said = now ? `${now.value}${now.count === undefined ? "" : `, ${format(now.count)}`}` : "Nothing yet";
  return (
    <div
      {...props}
      {...dress({ accent, theme, motion, corners, className, style }, "w-full min-w-0 text-start text-sm")}
    >
      <div aria-hidden className="mb-3 flex items-baseline justify-between gap-4">
        <span className="text-2xl leading-none font-medium tracking-[-0.03em] tabular-nums">{now?.value ?? "–"}</span>
        <span className="text-[0.8125rem] text-(--btn-muted)">{now?.count !== undefined && format(now.count)}</span>
      </div>
      <div
        role="slider"
        tabIndex={0}
        dir="ltr"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={Math.max(0, stops.length - 1)}
        aria-valuenow={at}
        aria-valuetext={said}
        onPointerDown={press}
        onPointerMove={(event) => setNear(find(event.currentTarget, event.clientX))}
        onPointerLeave={() => setNear(null)}
        onKeyDown={keys}
        className={cn("flex cursor-ew-resize touch-pan-y items-end rounded-[2px] select-none", line)}
        style={{ height }}
      >
        {stops.map((stop, index) => (
          <span key={stop.value} aria-hidden className="flex h-full min-w-0 flex-1 items-end justify-center">
            <span
              className={cn(
                "block w-0.5 rounded-full",
                index === at ? "bg-(--btn-live)" : "bg-(--btn-faint)",
                !still && "transition-[height,background-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
              )}
              style={{ height: `${rise(index) * 100}%` }}
            />
          </span>
        ))}
      </div>
      {stops.length > 0 && (
        <div aria-hidden dir="ltr" className={cn("mt-2 flex justify-between gap-4 text-(--btn-muted)", fact)}>
          <span>{stops[0].value}</span>
          {near !== null && near !== at && <span className="text-(--btn-text)">{stops[near]?.value}</span>}
          <span>{stops[stops.length - 1].value}</span>
        </div>
      )}
    </div>
  );
}
