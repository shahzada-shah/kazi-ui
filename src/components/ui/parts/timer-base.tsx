"use client";

import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Button } from "../button";
import { TurnIcon, readTurn, useStill } from "./button-parts";
import type { ButtonSize } from "./button-props";
import { dress } from "./dress";
import { PauseIcon, PlayIcon, RefreshIcon } from "./signs";

const words = {
  start: "Start",
  pause: "Pause",
  resume: "Go on",
  reset: "Start over",
  running: "Running",
  paused: (time: string) => `Paused at ${time}`,
  cleared: "Back to zero",
};

export type TimerBaseProps = Omit<ComponentProps<"div">, "children" | "onPause"> &
  Look & {
    /** Milliseconds it starts with. */
    defaultValue?: number;
    /** Runs from the start. */
    autoStart?: boolean;
    /** What is timed, for screen readers. */
    label?: string;
    /** Adds the hundredths of a second. */
    precise?: boolean;
    /** Leaves out the buttons. */
    hideControls?: boolean;
    /** How large it is. */
    size?: ButtonSize;
    /** Runs when it starts, and again after a pause. */
    onStart?: (value: number) => void;
    /** Runs when it stops, with the milliseconds so far. */
    onPause?: (value: number) => void;
    /** Runs when it goes back to zero. */
    onReset?: () => void;
    /** Your own words for the buttons and messages. */
    labels?: Partial<typeof words>;
  };

const two = (part: number) => String(part).padStart(2, "0");
/** Milliseconds as a clock, such as `1:04:09` or `4:09.31`. */
export function clock(value: number, precise = false) {
  const all = Math.floor(value / 1000);
  const [hours, minutes, seconds] = [Math.floor(all / 3600), Math.floor(all / 60) % 60, all % 60];
  return `${hours ? `${hours}:${two(minutes)}` : minutes}:${two(seconds)}${precise ? `.${two(Math.floor(value / 10) % 100)}` : ""}`;
}
/** The same in words, for screen readers. */
export function spokenClock(value: number) {
  const all = Math.floor(value / 1000);
  const parts = [
    [Math.floor(all / 3600), "hour"],
    [Math.floor(all / 60) % 60, "minute"],
    [all % 60, "second"],
  ] as const;
  return (
    parts
      .filter(([count], index) => count > 0 || (index === 2 && all === 0))
      .map(([count, unit]) => `${count} ${unit}${count === 1 ? "" : "s"}`)
      .join(" ") || "0 seconds"
  );
}

export type TimerState = { value: number; running: boolean; looks: Look };
export type TimerControls = { running: boolean; pause: () => void; start: () => void };
const sizes = { small: "text-xl", medium: "text-[2rem]", large: "text-5xl" };

export function TimerBase({
  defaultValue = 0,
  autoStart = false,
  label = "Timer",
  precise = false,
  hideControls = false,
  size = "medium",
  onStart,
  onPause,
  onReset,
  labels,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  tools,
  under,
  onTick,
  ...props
}: TimerBaseProps & {
  /** Stands beside the buttons. */
  tools?: (timer: TimerState) => ReactNode;
  /** Stands under the clock. */
  under?: (timer: TimerState) => ReactNode;
  /** Hears how it stands, after every change. */
  onTick?: (timer: TimerControls) => void;
}) {
  const say = { ...words, ...labels };
  const looks = { accent, theme, motion, corners };
  const still = useStill(motion);
  const [value, setValue] = useState(defaultValue);
  const [running, setRunning] = useState(autoStart);
  const [said, setSaid] = useState("");
  // Counts from a point in time, so a slow page loses nothing.
  const from = useRef(0);
  const now = useRef(defaultValue);
  useEffect(() => {
    if (!running) return;
    from.current = performance.now() - now.current;
    const timer = setInterval(
      () => {
        now.current = performance.now() - from.current;
        setValue(now.current);
      },
      precise ? 40 : 200,
    );
    return () => {
      clearInterval(timer);
      now.current = performance.now() - from.current;
    };
  }, [running, precise]);

  const start = () => {
    setRunning(true);
    setSaid(say.running);
    onStart?.(value);
  };
  const pause = () => {
    const at = running ? performance.now() - from.current : value;
    setRunning(false);
    setValue(at);
    setSaid(say.paused(spokenClock(at)));
    onPause?.(at);
  };
  const reset = () => {
    setRunning(false);
    now.current = 0;
    from.current = performance.now();
    setValue(0);
    setSaid(say.cleared);
    onReset?.();
  };
  const state: TimerState = { value, running, looks };
  useEffect(() => onTick?.({ running, pause, start }));
  return (
    <div
      role="group"
      aria-label={label}
      {...props}
      {...dress(
        { ...looks, className, style },
        "inline-grid min-w-0 max-w-full justify-items-center gap-4 text-center",
      )}
    >
      {/* Only said when someone asks for it. A clock that speaks every second is of no use. */}
      <span
        role="timer"
        aria-live="off"
        aria-label={spokenClock(value)}
        className={cn(
          "font-mono leading-none tracking-[-0.03em] tabular-nums",
          sizes[size],
          !running && value > 0 && "text-(--btn-muted)",
        )}
      >
        {clock(value, precise)}
      </span>
      {!hideControls && (
        <div className="flex flex-wrap justify-center gap-2">
          <Button
            {...looks}
            size={size === "large" ? "medium" : "small"}
            variant={running ? "soft" : "solid"}
            icon={
              <TurnIcon on={running} off={<PlayIcon />} over={<PauseIcon />} turn={readTurn("fill", "fast", still)} />
            }
            onClick={running ? pause : start}
          >
            {running ? say.pause : value > 0 ? say.resume : say.start}
          </Button>
          {tools?.(state)}
          <Button
            {...looks}
            size={size === "large" ? "medium" : "small"}
            variant="quiet"
            icon={<RefreshIcon />}
            aria-label={say.reset}
            disabled={value === 0 && !running}
            onClick={reset}
          />
        </div>
      )}
      <span role="status" className="sr-only">
        {said}
      </span>
      {under?.(state)}
    </div>
  );
}
