"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { useInView } from "@/hooks/use-in-view";
import { paces, useStill } from "./parts/button-parts";
import { dress } from "./parts/dress";

export type AnimatedNumberProps = Omit<ComponentProps<"span">, "children"> &
  Look & {
    /** The number. When it changes, its digits roll to the new one. */
    value?: number;
    /** Where it starts from, once it comes into view. Left out, it is just there. */
    from?: number;
    /** How it is written, such as `{ style: "currency", currency: "EUR" }`. */
    format?: Intl.NumberFormatOptions;
    /** What stands before and after it. */
    prefix?: string;
    /** What stands after the number, such as %. */
    suffix?: string;
    /** How a digit changes: it rolls to the new one, or fades into it, for a table or numbers that never rest. */
    change?: "roll" | "fade";
    /** How fast the digits roll, by name or in milliseconds. */
    speed?: "slow" | "normal" | "fast" | number;
    /** The language it is written in. */
    locale?: string;
  };

const digits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

export function AnimatedNumber({
  value = 0,
  from,
  format,
  prefix = "",
  suffix = "",
  change = "roll",
  speed = "slow",
  locale = "en-US",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: AnimatedNumberProps) {
  const box = useRef<HTMLSpanElement>(null);
  const seen = useInView(box, { once: true });
  const [started, setStarted] = useState(false);
  const still = useStill(motion);
  // A frame at the first number, so there is something to roll from.
  useEffect(() => {
    if (!seen) return;
    const frame = requestAnimationFrame(() => setStarted(true));
    return () => cancelAnimationFrame(frame);
  }, [seen]);
  const shown = from === undefined || started || still ? value : from;
  const write = (number: number) =>
    `${prefix}${new Intl.NumberFormat(locale, { ...format, numberingSystem: "latn" }).format(number)}${suffix}`;
  const time = typeof speed === "number" ? speed : paces[speed];
  const letters = [...write(shown)];
  return (
    <span
      {...props}
      ref={box}
      {...dress({ accent, theme, motion, corners, className, style }, "inline-block whitespace-nowrap tabular-nums")}
    >
      <span className="sr-only">{write(value)}</span>
      <span aria-hidden dir="ltr" className="inline-flex leading-[1.2]">
        {letters.map((letter, index) => {
          // Counted from the end, so the ones stay the ones when it gets longer.
          const place = letters.length - index;
          if (!/\d/.test(letter))
            return (
              <span key={`${place}${letter}`} className="whitespace-pre">
                {letter}
              </span>
            );
          if (change === "fade")
            return (
              <span key={place} className="inline-grid h-[1.2em] justify-items-center">
                {digits.map((digit) => (
                  <span
                    key={digit}
                    className={cn("col-start-1 row-start-1", digit !== Number(letter) && "opacity-0 select-none")}
                    style={{
                      transition: still ? "none" : `opacity ${Math.round(time / 3)}ms cubic-bezier(0.22, 1, 0.36, 1)`,
                    }}
                  >
                    {digit}
                  </span>
                ))}
              </span>
            );
          return (
            <span key={place} className="relative inline-block h-[1.2em] overflow-hidden">
              <span className="invisible">0</span>
              <span
                className="absolute inset-x-0 top-0 flex flex-col items-center"
                style={{
                  translate: `0 ${Number(letter) * -10}%`,
                  transition: still
                    ? "none"
                    : `translate ${time}ms cubic-bezier(0.22, 1, 0.36, 1) ${Math.min(place, 6) * 20}ms`,
                }}
              >
                {digits.map((digit) => (
                  <span key={digit} className={cn(digit !== Number(letter) && "select-none")}>
                    {digit}
                  </span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
    </span>
  );
}
