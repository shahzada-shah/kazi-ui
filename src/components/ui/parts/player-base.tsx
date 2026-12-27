"use client";

import { useEffect, useRef, useState, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Button } from "../button";
import { edged, fact, Swap, useStill } from "./button-parts";
import { lineAround } from "./choice-parts";
import { dress } from "./dress";
import { PauseIcon, PlayIcon, SkipBackIcon, SkipForwardIcon } from "./signs";

export type PlayerBaseProps = Omit<ComponentProps<"div">, "children" | "defaultValue"> &
  Look & {
    /** The steps: how many, or the name of each. */
    steps?: number | readonly string[];
    /** The step it is at, from 0, when you keep it yourself. */
    value?: number;
    /** The step it starts at. */
    defaultValue?: number;
    /** Runs when it goes to another step. */
    onValueChange?: (step: number) => void;
    /** Whether it plays, when you keep it yourself. */
    playing?: boolean;
    /** Whether it plays at the start. */
    defaultPlaying?: boolean;
    /** Runs when it starts or stops. */
    onPlayingChange?: (playing: boolean) => void;
    /** How long a step stays, in milliseconds. */
    interval?: number;
    /** What it plays, for screen readers. */
    label?: string;
    /** Writes the name of the step under the bar. */
    showName?: boolean;
    /** What the buttons are called. */
    labels?: Partial<typeof words>;
    disabled?: boolean;
  };

const words = { play: "Play", pause: "Pause", back: "The step before", next: "The next step", step: "Step" };

export function PlayerBase({
  steps = 1,
  value,
  defaultValue = 0,
  onValueChange,
  playing,
  defaultPlaying = false,
  onPlayingChange,
  interval = 2000,
  label = "Steps",
  showName = typeof steps !== "number",
  labels,
  disabled = false,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  pace = 1,
  loops = false,
  tools,
  ...props
}: PlayerBaseProps & {
  /** How many times faster. */
  pace?: number;
  /** Starts over after the last one. */
  loops?: boolean;
  /** At the end of the row. */
  tools?: ReactNode;
}) {
  const say = { ...words, ...labels };
  const looks = { accent, theme, motion, corners };
  const still = useStill(motion);
  const names = typeof steps === "number" ? [] : steps;
  const count = Math.max(1, typeof steps === "number" ? steps : steps.length);
  const [kept, setStep] = useKept(value, defaultValue, onValueChange);
  const [plays, setPlays] = useKept(playing, defaultPlaying, onPlayingChange);
  const [slid, setSlid] = useState(false);
  const step = Math.max(0, Math.min(count - 1, kept));
  const last = step === count - 1;
  const go = (next: number) => {
    const to = Math.max(0, Math.min(count - 1, next));
    if (to !== step) setStep(to);
  };
  const tick = () => {
    if (!last) return go(step + 1);
    if (loops) return setStep(0);
    setPlays(false);
  };
  const latest = useRef(tick);
  useEffect(() => void (latest.current = tick));
  useEffect(() => {
    if (!plays || disabled || slid) return;
    const timer = setTimeout(() => latest.current(), interval / pace);
    return () => clearTimeout(timer);
  }, [plays, disabled, slid, step, interval, pace]);
  const part = count > 1 ? step / (count - 1) : 1;
  const few = count <= 24;
  const quiet = { ...looks, size: "small", variant: "quiet", disabled } as const;
  return (
    <div
      role="group"
      aria-label={label}
      {...props}
      {...dress(
        { ...looks, className, style },
        "w-full min-w-0 rounded-[min(1rem,var(--btn-corner))] px-2 py-1.5 text-start text-sm [--fill:var(--btn-panel)]",
        edged,
      )}
    >
      <div className="flex items-center gap-1">
        <Button
          {...quiet}
          icon={<SkipBackIcon className="rtl:-scale-x-100" />}
          aria-label={say.back}
          disabled={disabled || step === 0}
          onClick={() => go(step - 1)}
        />
        <Button
          {...quiet}
          variant="soft"
          icon={<Swap on={plays} still={still} off={<PlayIcon />} over={<PauseIcon />} />}
          aria-label={plays ? say.pause : say.play}
          onClick={() => {
            // At the end, playing starts over.
            if (!plays && last) setStep(0);
            setPlays(!plays);
          }}
        />
        <Button
          {...quiet}
          icon={<SkipForwardIcon className="rtl:-scale-x-100" />}
          aria-label={say.next}
          disabled={disabled || last}
          onClick={() => go(step + 1)}
        />
        <div
          className={cn("relative mx-2 h-8 min-w-12 flex-1 rounded-[min(0.375rem,var(--btn-corner))]", lineAround)}
          style={{ "--at": `${part * 100}%` } as CSSProperties}
        >
          <span
            aria-hidden
            className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 overflow-clip rounded-full bg-(--btn-soft-hover)"
          >
            <span
              className={cn(
                "absolute inset-y-0 start-0 w-(--at) bg-(--btn-solid)",
                !still && "transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
              )}
            />
          </span>
          {few &&
            Array.from({ length: count }, (_, index) => (
              <span
                key={index}
                aria-hidden
                className={cn(
                  "absolute top-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-(--btn-panel) transition-colors duration-200 rtl:translate-x-1/2",
                  index <= step ? "bg-(--btn-solid)" : "bg-(--btn-faint)",
                )}
                style={{ insetInlineStart: `${count > 1 ? (index / (count - 1)) * 100 : 100}%` }}
              />
            ))}
          <span
            aria-hidden
            className={cn(
              "absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-(--btn-panel) bg-(--btn-solid) rtl:translate-x-1/2",
              !still && "transition-[inset-inline-start] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
            )}
            style={{ insetInlineStart: "var(--at)" }}
          />
          <input
            type="range"
            aria-label={label}
            aria-valuetext={`${say.step} ${step + 1} of ${count}${names[step] ? `, ${names[step]}` : ""}`}
            min={0}
            max={count - 1}
            step={1}
            value={step}
            disabled={disabled || count < 2}
            onChange={(event) => go(Number(event.target.value))}
            // It waits while someone holds the bar.
            onPointerDown={() => setSlid(true)}
            onPointerUp={() => setSlid(false)}
            onPointerCancel={() => setSlid(false)}
            className="absolute -inset-x-1.5 inset-y-0 m-0 w-[calc(100%+0.75rem)] cursor-pointer opacity-0 disabled:cursor-default"
          />
        </div>
        <span aria-hidden className={cn("shrink-0 px-1 text-(--btn-muted)", fact)}>
          {String(step + 1).padStart(String(count).length, "\u2007")} / {count}
        </span>
        {tools}
      </div>
      {showName && names[step] && (
        <p
          aria-live={plays ? "off" : "polite"}
          className="truncate px-2.5 pt-0.5 pb-1.5 text-[0.8125rem] text-(--btn-muted)"
        >
          {names[step]}
        </p>
      )}
    </div>
  );
}
