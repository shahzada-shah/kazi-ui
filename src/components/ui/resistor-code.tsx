"use client";

import { useState, type ComponentProps } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { line } from "./parts/button-parts";
import { dress } from "./parts/dress";
import { writeQuantity } from "./parts/quantity";

export type ResistorCodeProps = Omit<ComponentProps<"div">, "children" | "defaultValue"> &
  Look & {
    /** The resistance in ohms, when you keep it yourself. */
    value?: number;
    /** The resistance at the start. */
    defaultValue?: number;
    /** Runs with the resistance after another color is picked. */
    onValueChange?: (ohms: number) => void;
    /** How far off it may be, in percent. */
    tolerance?: 0.1 | 0.25 | 0.5 | 1 | 2 | 5 | 10;
    /** Four bands have two digits, five have three. */
    bands?: 4 | 5;
    /** Shows it, and lets nobody change it. */
    readOnly?: boolean;
    /** What the colors are called, from black to white, then gold and silver. */
    colorNames?: readonly string[];
    /** What it is, for screen readers. */
    label?: string;
  };

/** The colors are the standard, so they stay the same in every theme. The last two are gold and silver. */
const paint = [
  "#1b1b1d",
  "#7a4a2b",
  "#cf2e2e",
  "#ec7f22",
  "#f0ca2c",
  "#2f9a52",
  "#2f62c9",
  "#8547b8",
  "#8b8b92",
  "#f6f6f4",
  "#c29a3f",
  "#c3c5ca",
];
const named = [
  "Black",
  "Brown",
  "Red",
  "Orange",
  "Yellow",
  "Green",
  "Blue",
  "Violet",
  "Gray",
  "White",
  "Gold",
  "Silver",
];
const [GOLD, SILVER] = [10, 11];
const tolerances: Record<number, number> = { 1: 1, 2: 2, 0.5: 5, 0.25: 6, 0.1: 7, 5: GOLD, 10: SILVER };

/** The digits and the power of ten that come closest. */
function split(ohms: number, digits: number) {
  if (!(ohms > 0)) return { digits: Array<number>(digits).fill(0), power: 0 };
  let power = Math.floor(Math.log10(ohms) + 1e-9) - digits + 1;
  let whole = Math.round(ohms / 10 ** power);
  if (whole >= 10 ** digits) {
    whole /= 10;
    power += 1;
  }
  // Under gold and silver there is no color left, so it leads with a zero.
  while (power < -2) {
    whole = Math.round(whole / 10);
    power += 1;
  }
  return { digits: [...String(whole).padStart(digits, "0")].map(Number), power: Math.min(9, power) };
}
const colorOf = (power: number) => (power === -1 ? GOLD : power === -2 ? SILVER : power);
const powerOf = (color: number) => (color === GOLD ? -1 : color === SILVER ? -2 : color);

export function ResistorCode({
  value,
  defaultValue = 4700,
  onValueChange,
  tolerance = 5,
  bands = 4,
  readOnly = false,
  colorNames = named,
  label = "Resistor",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: ResistorCodeProps) {
  const [ohms, setOhms] = useKept(value, defaultValue, onValueChange);
  const [open, setOpen] = useState(0);
  const count = bands - 2;
  const { digits, power } = split(ohms, count);
  const colors = [...digits, colorOf(power), tolerances[tolerance]];
  const places = [...["First digit", "Second digit", "Third digit"].slice(0, count), "Multiplier", "Tolerance"];
  const at = Math.min(open, count);
  const spots = bands === 4 ? [24, 38, 52, 76] : [22, 33, 44, 55, 77];
  const pick = (color: number) => {
    const next = [...digits];
    if (at < count) next[at] = color;
    const exponent = at === count ? powerOf(color) : power;
    // Powers under one are divided, so 4.7 does not become 4.7000000000000002.
    const whole = Number(next.join(""));
    setOhms(exponent < 0 ? whole / 10 ** -exponent : whole * 10 ** exponent);
  };
  const means = (color: number) =>
    at < count ? String(color) : `× ${writeQuantity(10 ** powerOf(color)).replace(/^1 (?=\S)/, "1")}`;
  return (
    <div
      role="group"
      aria-label={label}
      {...props}
      {...dress({ accent, theme, motion, corners, className, style }, "w-full min-w-0 text-center text-sm")}
    >
      <p role="status" className="text-2xl leading-none font-medium tracking-[-0.03em] tabular-nums">
        {writeQuantity(ohms, "Ω")}{" "}
        <span className="text-base font-normal tracking-normal text-(--btn-muted)">±{tolerance}%</span>
      </p>
      <p className="mt-2 text-[0.8125rem] text-(--btn-muted) tabular-nums">
        {writeQuantity(ohms * (1 - tolerance / 100), "Ω")} to {writeQuantity(ohms * (1 + tolerance / 100), "Ω")}
      </p>
      <div dir="ltr" className="relative mx-auto mt-5 h-16 w-full max-w-72">
        <span aria-hidden className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-(--btn-faint)" />
        <div className="absolute inset-y-0 inset-x-[14%]">
          <svg
            aria-hidden
            viewBox="0 0 200 64"
            preserveAspectRatio="none"
            fill="none"
            className="absolute inset-0 size-full overflow-visible"
          >
            <path
              d="M22 1C34 1 38 8 50 8H150C162 8 166 1 178 1C191 1 199 14 199 32S191 63 178 63C166 63 162 56 150 56H50C38 56 34 63 22 63C9 63 1 50 1 32S9 1 22 1Z"
              vectorEffect="non-scaling-stroke"
              className="fill-(--btn-panel) stroke-(--btn-faint)"
            />
          </svg>
          {colors.map((color, index) => {
            const fixed = readOnly || index > count;
            const band = (
              <span
                aria-hidden
                className="block h-full w-full border-x border-[color-mix(in_srgb,var(--btn-text)_30%,transparent)]"
                style={{ background: paint[color] }}
              />
            );
            const shape = "absolute inset-y-[12.5%] w-[7%] -translate-x-1/2";
            const said = `${places[index]}: ${colorNames[color]}`;
            return fixed ? (
              <span key={index} role="img" aria-label={said} className={shape} style={{ left: `${spots[index]}%` }}>
                {band}
              </span>
            ) : (
              <button
                key={index}
                type="button"
                aria-label={said}
                aria-pressed={index === at}
                onClick={() => setOpen(index)}
                className={cn(shape, "cursor-pointer after:absolute after:-inset-x-1.5 after:-inset-y-2", line)}
                style={{ left: `${spots[index]}%` }}
              >
                {band}
                <span
                  className={cn(
                    "absolute inset-x-0 -bottom-3.5 h-0.5",
                    index === at ? "bg-(--btn-live)" : "bg-transparent",
                  )}
                />
              </button>
            );
          })}
        </div>
      </div>
      {readOnly ? (
        <p className="mt-4 text-[0.8125rem] text-(--btn-muted)">
          {colors.map((color) => colorNames[color]).join(", ")}
        </p>
      ) : (
        <div className="mt-6">
          <p className="mb-2 text-[0.8125rem] text-(--btn-muted)">{places[at]}</p>
          <div
            role="group"
            aria-label={places[at]}
            className="mx-auto grid max-w-96 gap-0.5"
            style={{ gridTemplateColumns: `repeat(${at < count ? (at === 0 ? 9 : 10) : 6}, minmax(0, 1fr))` }}
          >
            {paint.map((color, index) =>
              at < count && (index > 9 || (index === 0 && at === 0)) ? null : (
                <button
                  key={color}
                  type="button"
                  aria-pressed={colors[at] === index}
                  aria-label={`${colorNames[index]}, ${means(index)}`}
                  title={`${colorNames[index]}, ${means(index)}`}
                  onClick={() => pick(index)}
                  className={cn(
                    "grid cursor-pointer justify-items-center gap-1 rounded-[min(0.5rem,var(--btn-corner))] px-1 py-1.5 transition-colors duration-150 hover:bg-(--btn-soft)",
                    colors[at] === index && "bg-(--btn-soft-hover)",
                    line,
                  )}
                >
                  <span
                    aria-hidden
                    className="size-5 rounded-[min(0.25rem,var(--btn-corner))] border border-[color-mix(in_srgb,var(--btn-text)_30%,transparent)]"
                    style={{ background: color }}
                  />
                  <span className="text-center font-mono text-[0.6875rem] whitespace-nowrap text-(--btn-muted) tabular-nums">
                    {means(index)}
                  </span>
                </button>
              ),
            )}
          </div>
        </div>
      )}
    </div>
  );
}
