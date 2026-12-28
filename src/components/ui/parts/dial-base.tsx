"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { useFormReset } from "@/hooks/use-form-reset";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import { pull } from "@/lib/pull";
import { useStill } from "./button-parts";
import { Framed, noteId, type FramedProps } from "./framed";

export type DialBaseProps = FramedProps & {
  /** The number, when you keep it yourself. */
  value?: number;
  /** The number at the start. */
  defaultValue?: number;
  /** Runs with every new number. */
  onValueChange?: (value: number) => void;
  /** The number at the start of the turn. */
  min?: number;
  /** The number at its end. */
  max?: number;
  /** How far one click of the dial goes. */
  step?: number;
  /** How the number is written, such as `(value) => `${value} dB``. */
  format?: (value: number) => string;
  /** The name of the value in a form. */
  name?: string;
};

/** It turns from lower left to lower right, over the top. */
export const SWEEP = 270;
const START = -135;
const across = { small: 72, medium: 96, large: 128 };
/** A spot on a circle. Rounded, so the server and the browser write the same. */
export const spot = (degrees: number, radius: number) => {
  const angle = ((degrees - 90) * Math.PI) / 180;
  return [50 + radius * Math.cos(angle), 50 + radius * Math.sin(angle)].map((side) => Math.round(side * 100) / 100) as [
    number,
    number,
  ];
};

export function DialBase({
  label = "Level",
  value,
  defaultValue,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  format = String,
  name,
  size = "medium",
  snap = (next) => next,
  around,
  onDoubleClick,
  onKey,
  pad = 0,
  ...given
}: DialBaseProps & {
  /** Where it settles while it is dragged. */
  snap?: (value: number) => number;
  /** Drawn around it, in a square of 100. It gets the angle of a number. */
  around?: (angle: (value: number) => number, now: number) => ReactNode;
  onDoubleClick?: (set: (value: number) => void) => void;
  /** More keys. It says yes when it took one. */
  onKey?: (event: KeyboardEvent, set: (value: number) => void) => boolean;
  /** Room around it, in pixels. */
  pad?: number;
}) {
  const id = useId();
  const knob = useRef<HTMLDivElement>(null);
  const hidden = useRef<HTMLInputElement>(null);
  const start = defaultValue ?? min;
  const [now, setNow] = useKept(value, start, onValueChange);
  const [turning, setTurning] = useState(false);
  const still = useStill(given.motion);
  useFormReset(hidden, () => setNow(start));
  const places = Math.max(...[step, min].map((each) => (String(each).split(".")[1] ?? "").length));
  const fit = (next: number) =>
    Number(Math.min(max, Math.max(min, min + Math.round((next - min) / step) * step)).toFixed(places));
  const set = (next: number) => {
    const kept = fit(next);
    if (kept !== now) setNow(kept);
  };
  const angle = (each: number) => START + ((Math.min(max, Math.max(min, each)) - min) / (max - min || 1)) * SWEEP;
  const latest = useRef({ set, now });
  useEffect(() => void (latest.current = { set, now }));

  // The wheel turns it once someone is at it, so a page never stops scrolling by accident.
  useEffect(() => {
    const element = knob.current;
    let sum = 0;
    const wheel = (event: WheelEvent) => {
      if (document.activeElement !== element || element?.ariaDisabled === "true") return;
      event.preventDefault();
      sum += event.deltaY || event.deltaX;
      if (Math.abs(sum) < 24) return;
      latest.current.set(latest.current.now - Math.sign(sum) * step);
      sum = 0;
    };
    element?.addEventListener("wheel", wheel, { passive: false });
    return () => element?.removeEventListener("wheel", wheel);
  }, [step]);

  function drag(event: PointerEvent<HTMLDivElement>) {
    if (given.disabled || event.button > 0) return;
    const box = event.currentTarget.getBoundingClientRect();
    const middle = [box.left + box.width / 2, box.top + box.height / 2];
    const at = (x: number, y: number) => (Math.atan2(y - middle[1], x - middle[0]) * 180) / Math.PI;
    let last = at(event.clientX, event.clientY);
    // The turn is added up, so it cannot jump over the gap at the foot.
    let turned = ((now - min) / (max - min || 1)) * SWEEP;
    let kept = now;
    setTurning(true);
    pull(event, {
      move(_x, _y, moved) {
        // Close to the middle, a hair would be half a turn.
        if (Math.hypot(moved.clientX - middle[0], moved.clientY - middle[1]) < 8) return;
        const here = at(moved.clientX, moved.clientY);
        turned += ((here - last + 540) % 360) - 180;
        last = here;
        const held = Math.min(SWEEP, Math.max(0, turned));
        const next = fit(snap(min + (held / SWEEP) * (max - min)));
        if (Math.abs(turned - held) > 45) turned = held;
        if (next !== kept) setNow((kept = next));
      },
      end: () => setTurning(false),
    });
  }
  function keys(event: KeyboardEvent) {
    if (given.disabled || onKey?.(event, set)) return;
    const next = {
      ArrowUp: now + step,
      ArrowRight: now + step,
      ArrowDown: now - step,
      ArrowLeft: now - step,
      PageUp: now + step * 10,
      PageDown: now - step * 10,
      Home: min,
      End: max,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    set(next);
  }
  // As many clicks as can be told apart.
  const count = Math.round((max - min) / step);
  const clicks = count <= 40 ? count : ([20, 25, 30, 40].find((each) => count % each === 0) ?? 27);
  return (
    <Framed id={id} given={{ size, ...given, className: cn("w-fit", given.className) }}>
      <div className="grid justify-items-center gap-2">
        {label && (
          <span id={`${id}-name`} className="text-[0.93em] leading-none font-medium">
            {label}
          </span>
        )}
        <div
          ref={knob}
          role="slider"
          tabIndex={given.disabled ? -1 : 0}
          aria-labelledby={label ? `${id}-name` : undefined}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={now}
          aria-valuetext={format(now)}
          aria-disabled={given.disabled || undefined}
          aria-describedby={noteId(id, given)}
          onPointerDown={drag}
          onKeyDown={keys}
          onDoubleClick={() => !given.disabled && onDoubleClick?.(set)}
          className={cn(
            "relative touch-none rounded-full outline-none select-none focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-(--btn-muted) focus-visible:outline-solid",
            given.disabled ? "cursor-default" : turning ? "cursor-grabbing" : "cursor-grab",
          )}
          style={{ width: across[size], height: across[size], margin: pad }}
        >
          <svg aria-hidden viewBox="0 0 100 100" className="size-full overflow-visible">
            {Array.from({ length: clicks + 1 }, (_, index) => {
              const each = START + (index / clicks) * SWEEP;
              const [x1, y1] = spot(each, 44);
              const [x2, y2] = spot(each, 49);
              return (
                <path
                  key={index}
                  d={`M${x1} ${y1}L${x2} ${y2}`}
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  className={cn(
                    "transition-[stroke] duration-150",
                    each <= angle(now) + 0.01 ? "stroke-(--btn-live)" : "stroke-(--btn-faint)",
                  )}
                />
              );
            })}
            <circle cx="50" cy="50" r="37" strokeWidth="1" className="fill-(--btn-float) stroke-(--btn-line)" />
            <g
              style={{ transform: `rotate(${Math.round(angle(now) * 100) / 100}deg)`, transformOrigin: "50px 50px" }}
              className={cn(
                !still && !turning && "transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
              )}
            >
              <path d="M50 18v8" strokeWidth="3" strokeLinecap="round" className="stroke-(--btn-live)" />
            </g>
            {around?.(angle, now)}
          </svg>
          <span
            aria-hidden
            className={cn(
              "pointer-events-none absolute inset-0 grid place-items-center font-mono font-medium tracking-tight tabular-nums",
              size === "small" ? "text-xs" : size === "large" ? "text-base" : "text-sm",
            )}
          >
            {format(now)}
          </span>
        </div>
      </div>
      <input ref={hidden} type="hidden" name={name} value={now} disabled={given.disabled || !name} />
    </Framed>
  );
}
