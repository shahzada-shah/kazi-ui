"use client";

import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { scaleOf } from "@/lib/scale";
import { Button } from "../button";
import { lineInside, Swap, useStill } from "./button-parts";
import { PauseIcon, PlayIcon } from "./signs";
import { dress } from "./dress";

export type MarqueeBaseProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** What passes by. */
    children?: ReactNode;
    /** What it is, for screen readers. */
    label?: string;
    /** How far it goes in a second, in pixels. */
    speed?: number;
    /** The room between two things, in pixels. */
    gap?: number;
    /** Goes the other way. */
    reverse?: boolean;
    /** The words screen readers hear for the button. */
    labels?: { pause?: string; play?: string };
  };

export function MarqueeBase({
  children,
  label = "Passing by",
  speed = 32,
  gap = 32,
  reverse = false,
  labels,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  down = false,
  ...props
}: MarqueeBaseProps & {
  /** Goes up in place of sideways. */
  down?: boolean;
}) {
  const row = useRef<HTMLDivElement>(null);
  const moving = useRef<Animation | null>(null);
  const still = useStill(motion);
  const [paused, setPaused] = useState(false);
  const [waits, setWaits] = useState(false);
  const [copies, setCopies] = useState(1);
  const stops = paused || waits;
  useEffect(() => {
    const element = row.current;
    if (!element?.animate || still) return;
    let long = 0;
    const start = () => {
      const once = element.firstElementChild!.getBoundingClientRect();
      const scale = scaleOf(element.parentElement!);
      const next = (down ? once.height : once.width) / scale + gap;
      if (next <= gap) return;
      const room = element.parentElement!.getBoundingClientRect();
      setCopies(Math.min(24, Math.max(1, Math.ceil((down ? room.height : room.width) / scale / next))));
      if (next === long) return;
      long = next;
      const at = moving.current?.effect?.getComputedTiming().progress ?? 0;
      moving.current?.cancel();
      const way = !down && getComputedStyle(element).direction === "rtl" ? 1 : -1;
      const ends = [{ translate: "0 0" }, { translate: down ? `0 ${way * next}px` : `${way * next}px 0` }];
      const time = (next / Math.max(1, speed)) * 1000;
      moving.current = element.animate(reverse ? ends.reverse() : ends, { duration: time, iterations: Infinity });
      moving.current.currentTime = at * time;
      if (element.dataset.stops) moving.current.pause();
    };
    start();
    const watch = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(start);
    watch?.observe(element.firstElementChild!);
    watch?.observe(element.parentElement!);
    return () => {
      watch?.disconnect();
      moving.current?.cancel();
      moving.current = null;
    };
  }, [still, speed, gap, reverse, down]);
  useEffect(() => {
    if (stops) moving.current?.pause();
    else moving.current?.play();
  }, [stops]);
  const set = cn("flex shrink-0 items-center", down && "flex-col");
  return (
    <div
      role="group"
      aria-label={label}
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "flex w-full min-w-0 items-center gap-3 text-start text-sm",
      )}
    >
      <div
        role={still ? "region" : undefined}
        aria-label={still ? label : undefined}
        tabIndex={still ? 0 : undefined}
        onPointerEnter={(event) => event.pointerType !== "touch" && setWaits(true)}
        onPointerLeave={() => setWaits(false)}
        onFocus={() => setWaits(true)}
        onBlur={() => setWaits(false)}
        className={cn(
          "min-w-0 flex-1 [scrollbar-width:thin]",
          down ? "h-full [contain:block-size]" : "[contain:inline-size]",
          still ? cn("overflow-auto", lineInside) : "overflow-hidden",
        )}
      >
        <div
          ref={row}
          data-stops={stops || undefined}
          className={cn("flex", down ? "flex-col" : "w-max")}
          style={{ gap }}
        >
          <div className={set} style={{ gap }}>
            {children}
          </div>
          {/* The same again, as often as it takes to leave no gap when the first one is gone. */}
          {!still &&
            Array.from({ length: copies }, (_, copy) => (
              <div key={copy} aria-hidden inert className={set} style={{ gap }}>
                {children}
              </div>
            ))}
        </div>
      </div>
      {!still && (
        <Button
          {...{ accent, theme, motion, corners }}
          size="small"
          variant="quiet"
          icon={
            <Swap on={paused} still={still} off={<PauseIcon variant="solid" />} over={<PlayIcon variant="solid" />} />
          }
          aria-label={paused ? (labels?.play ?? "Play") : (labels?.pause ?? "Pause")}
          onClick={() => setPaused(!paused)}
        />
      )}
    </div>
  );
}
