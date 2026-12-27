"use client";

import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import type { ButtonSize } from "./parts/button-props";
import { useStill } from "./parts/button-parts";
import { dress } from "./parts/dress";

export type CountdownProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** When it ends: a time with its zone, such as `2026-06-24T09:20:00Z`. */
    to?: string | number | Date;
    /** How long it runs from now, in seconds, in place of an end. */
    seconds?: number;
    /** What it counts to. */
    label?: ReactNode;
    /** What it says at the end, and has read out. */
    doneLabel?: string;
    /** Runs once at the end. */
    onEnd?: () => void;
    /** The parts beside each other with their names, or one short line. */
    variant?: "parts" | "line";
    /** How large it is. */
    size?: ButtonSize;
    /** The names of the parts. */
    units?: { days?: string; hours?: string; minutes?: string; seconds?: string };
  };

const sizes = {
  small: "text-[0.8125rem] [--digits:1.25rem]",
  medium: "text-sm [--digits:2rem]",
  large: "text-base [--digits:3rem]",
};
const two = (part: number) => String(part).padStart(2, "0");

export function Countdown({
  to,
  seconds,
  label,
  doneLabel = "It is time",
  onEnd,
  variant = "parts",
  size = "medium",
  units,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: CountdownProps) {
  // The server does not know the time, so it draws what is certain.
  const [left, setLeft] = useState<number | null>(seconds ?? null);
  const still = useStill(motion);
  const ended = useRef(onEnd);
  useEffect(() => void (ended.current = onEnd));
  const until = to === undefined ? undefined : new Date(to).getTime();
  useEffect(() => {
    const end = until ?? (seconds === undefined ? undefined : Date.now() + seconds * 1000);
    if (end === undefined || Number.isNaN(end)) return;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const now = Math.max(0, end - Date.now());
      setLeft(Math.ceil(now / 1000));
      if (now === 0) return ended.current?.();
      // Wakes up when the next second is over, so none is passed or shown twice.
      timer = setTimeout(tick, now % 1000 || 1000);
    };
    tick();
    return () => clearTimeout(timer);
  }, [until, seconds]);

  const all = left ?? 0;
  const parts = [
    { name: units?.days ?? "days", value: Math.floor(all / 86400) },
    { name: units?.hours ?? "hours", value: Math.floor(all / 3600) % 24 },
    { name: units?.minutes ?? "min", value: Math.floor(all / 60) % 60 },
    { name: units?.seconds ?? "sec", value: all % 60 },
  ];
  // Days and hours go once there are none.
  const shown = parts.slice(
    Math.min(
      2,
      Math.max(
        0,
        parts.findIndex(({ value }) => value > 0),
      ) || (parts[0].value ? 0 : 2),
    ),
  );
  const done = left === 0;
  const digits = "font-mono text-(length:--digits) leading-none font-medium tracking-tight tabular-nums";
  return (
    <div
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "inline-grid justify-items-center gap-2 text-center",
        sizes[size],
      )}
    >
      {label && <p className="text-(--btn-muted)">{label}</p>}
      {done ? (
        <p className="flex min-h-(--digits) items-center font-medium">{doneLabel}</p>
      ) : (
        <div
          role="timer"
          aria-label={shown.map(({ name, value }) => `${value} ${name}`).join(", ")}
          className={cn("flex", variant === "parts" ? "gap-2" : "items-baseline")}
        >
          {shown.map(({ name, value }, index) => (
            <span
              key={name}
              aria-hidden
              className={cn(
                variant === "parts" &&
                  "grid min-w-[calc(var(--digits)*1.9)] justify-items-center gap-2 rounded-[min(0.75rem,var(--btn-corner))] border border-(--btn-line) bg-(--btn-panel) px-3 py-3",
              )}
            >
              <span className={cn("flex", digits)}>
                {variant === "line" && index > 0 && <span className="text-(--btn-faint)">:</span>}
                {(left === null ? "--" : two(value)).split("").map((digit, place) => (
                  <span
                    key={`${place}-${digit}`}
                    className={cn(
                      !still && "transition-[opacity,translate] duration-200 starting:translate-y-1 starting:opacity-0",
                    )}
                  >
                    {digit}
                  </span>
                ))}
              </span>
              {variant === "parts" && <span className="text-[0.75rem] leading-none text-(--btn-muted)">{name}</span>}
            </span>
          ))}
        </div>
      )}
      <span role="status" className="sr-only">
        {done ? doneLabel : ""}
      </span>
    </div>
  );
}
