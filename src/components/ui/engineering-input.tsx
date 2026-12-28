"use client";

import { useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { line } from "./parts/button-parts";
import { readQuantity, writeQuantity } from "./parts/quantity";
import { Input, type InputProps } from "./input";

/** How many standard values there are between 1 and 10. */
export type PartSeries = "E6" | "E12" | "E24";
export type EngineeringInputProps = Omit<
  InputProps,
  "type" | "value" | "defaultValue" | "onValueChange" | "stepper" | "count" | "min" | "max"
> & {
  /** What it is counted in, such as `Ω`, `F` or `Hz`. */
  unit?: string;
  /** The number, without a prefix, when you keep it yourself. */
  value?: number | null;
  /** The number at the start. */
  defaultValue?: number | null;
  /** Runs with the number, or `null` when it is empty or cannot be read. */
  onValueChange?: (value: number | null) => void;
  /** The least it takes. */
  min?: number;
  /** The most it takes. */
  max?: number;
  /** Offers the nearest value that parts are sold in. */
  series?: PartSeries;
  /** What it says when it cannot be read. */
  wrong?: ReactNode;
};

const E24 = [10, 11, 12, 13, 15, 16, 18, 20, 22, 24, 27, 30, 33, 36, 39, 43, 47, 51, 56, 62, 68, 75, 82, 91];
const every = { E6: 4, E12: 2, E24: 1 };

/** The value in the series that is the fewest percent away. */
export function nearestPart(value: number, series: PartSeries) {
  if (!(value > 0)) return value;
  const power = Math.floor(Math.log10(value) + 1e-9) - 1;
  const own = E24.filter((_, index) => index % every[series] === 0);
  const all = [...own.map((each) => [each, power]), [own[0] * 10, power], [own[own.length - 1] / 10, power]];
  const real = all.map(([each, ten]) => Number(`${each}e${ten}`));
  return real.reduce((best, each) =>
    Math.abs(Math.log(each / value)) < Math.abs(Math.log(best / value)) ? each : best,
  );
}

export function EngineeringInput({
  unit = "",
  value,
  defaultValue = null,
  onValueChange,
  min = -Infinity,
  max = Infinity,
  series,
  wrong,
  label = "Value",
  hint,
  error,
  onBlur,
  ...props
}: EngineeringInputProps) {
  const [typed, setTyped] = useState<string | null>(null);
  const [kept, setKept] = useState(defaultValue);
  const now = value === undefined ? kept : value;
  const neat = now === null ? "" : writeQuantity(now, "", 6);
  const text = typed ?? neat;
  const read = typed === null ? now : typed.trim() === "" ? null : readQuantity(typed, unit);
  const unread = typed !== null && typed.trim() !== "" && read === null;
  const out = read !== null && (read < min || read > max);
  const near = series && read !== null && read > 0 ? nearestPart(read, series) : null;
  const off = near !== null && read ? ((near - read) / read) * 100 : 0;
  const send = (next: number | null) => {
    setKept(next);
    onValueChange?.(next);
  };
  const problem = unread
    ? (wrong ?? `Write a number, such as 4.7k or 220n`)
    : out
      ? min === -Infinity
        ? `At most ${writeQuantity(max, unit)}`
        : max === Infinity
          ? `At least ${writeQuantity(min, unit)}`
          : `Between ${writeQuantity(min, unit)} and ${writeQuantity(max, unit)}`
      : undefined;
  return (
    <Input
      autoComplete="off"
      spellCheck={false}
      {...props}
      label={label}
      // The mono font has no Ω, and the one that stands in for it sits too high.
      after={unit ? <span className="font-sans">{unit}</span> : undefined}
      value={text}
      error={error ?? problem}
      hint={
        hint ??
        (near !== null && Math.abs(off) > 0.05 ? (
          <>
            Nearest in {series}:{" "}
            <button
              type="button"
              onClick={() => {
                setTyped(null);
                send(near);
              }}
              className={cn(
                "cursor-pointer text-(--btn-text) underline decoration-(--btn-faint) underline-offset-3 hover:decoration-current",
                line,
              )}
            >
              {writeQuantity(near, unit)}
            </button>
            , {off > 0 ? "+" : "−"}
            {Math.abs(off).toFixed(1)}%
          </>
        ) : typed !== null && read !== null ? (
          `Reads as ${writeQuantity(read, unit, 6)}`
        ) : (
          `Takes 4.7k, 4k7 or 220n`
        ))
      }
      onValueChange={(next) => {
        setTyped(next);
        const found = next.trim() === "" ? null : readQuantity(next, unit);
        send(found !== null && (found < min || found > max) ? null : found);
      }}
      onBlur={(event) => {
        // What can be read is written neatly. What cannot stays, so it can be put right.
        if (!problem) setTyped(null);
        onBlur?.(event);
      }}
    />
  );
}
