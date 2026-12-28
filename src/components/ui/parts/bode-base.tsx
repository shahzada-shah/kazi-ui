"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { fact, line } from "./button-parts";
import { dress, panel } from "./dress";
import { usePlotCursor } from "./plot-cursor";
import { writeQuantity } from "./quantity";

export type BodePoint = {
  /** The frequency, in hertz. */
  hertz: number;
  /** How much stronger it comes out, in decibels. */
  gain: number;
  /** How far it is turned, in degrees. */
  phase?: number;
};
export type BodeBaseProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** The response, from low to high. */
    points?: readonly BodePoint[];
    /** What it is of. */
    label?: string;
    /** How high each plot is, in pixels. */
    height?: number;
    /** The least and the most gain it shows. Left out, it fits the points. */
    gainRange?: readonly [number, number];
    /** The least and the most phase it shows. */
    phaseRange?: readonly [number, number];
    /** What it says without points. */
    empty?: ReactNode;
  };

const NONE: readonly BodePoint[] = [];
const round = (value: number) => (Math.round(value * 10) / 10 || 0).toString().replace("-", "−");
export const writeGain = (value: number) => `${round(value)} dB`;
export const writePhase = (value: number) => `${round(value)}°`;

/** The step between lines that leaves three to six of them. */
const steps = (low: number, high: number, sizes: readonly number[]) => {
  const size = sizes.find((each) => (high - low) / each <= 5) ?? sizes[sizes.length - 1];
  const out: number[] = [];
  for (let at = Math.ceil(low / size) * size; at <= high + 1e-9; at += size) out.push(at);
  return out;
};

export type BodeMark = { hertz: number; gain?: number; phase?: number };

export function BodeBase({
  points = NONE,
  label = "Frequency response",
  height = 132,
  gainRange,
  phaseRange,
  empty = "No points yet",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  marks = [],
  foot,
  ...props
}: BodeBaseProps & {
  /** Moments worth a line of their own. */
  marks?: readonly BodeMark[];
  foot?: ReactNode;
}) {
  const logs = points.map(({ hertz }) => Math.log10(hertz));
  const [from, to] = [logs[0] ?? 0, logs[logs.length - 1] ?? 1];
  const cursor = usePlotCursor(from, to, logs);
  const near = cursor.at === null ? undefined : points[logs.indexOf(cursor.at)];
  // Rounded, since a server and a browser may differ in the last digit.
  const place = (part: number) => Math.round(part * 10000) / 100;
  const x = (hertz: number) => place((Math.log10(hertz) - from) / (to - from || 1));
  const turned = points.some(({ phase }) => phase !== undefined);
  const fit = (values: number[], size: number): [number, number] => [
    Math.floor(Math.min(...values) / size) * size,
    Math.ceil((Math.max(...values) + size / 20) / size) * size,
  ];
  const decades: number[] = [];
  for (let at = Math.ceil(from - 1e-9); at <= to + 1e-9; at++) decades.push(10 ** at);
  const fine = decades.flatMap((ten) => [2, 3, 4, 5, 6, 7, 8, 9].map((times) => ten * times));
  // Before the first whole decade there are lines too.
  if (decades[0]) fine.push(...[2, 3, 4, 5, 6, 7, 8, 9].map((times) => (decades[0] / 10) * times));
  const inside = fine.filter((hertz) => hertz >= 10 ** from && hertz <= 10 ** to);
  const said = (point: BodePoint) =>
    [writeQuantity(point.hertz, "Hz"), writeGain(point.gain), point.phase !== undefined && writePhase(point.phase)]
      .filter(Boolean)
      .join(", ");

  const plot = (
    name: string,
    of: (point: BodePoint | BodeMark) => number | undefined,
    [low, high]: readonly [number, number],
    sizes: readonly number[],
    write: (value: number) => string,
  ) => {
    const y = (value: number) => place(1 - (value - low) / (high - low || 1));
    const path = points
      .flatMap((point) => {
        const value = of(point);
        return value === undefined ? [] : [`${x(point.hertz).toFixed(2)} ${y(value).toFixed(2)}`];
      })
      .join("L");
    const at = near && of(near);
    return (
      <div>
        <p className="mb-1.5 ms-[3.25rem] flex justify-between gap-4 text-[0.75rem] text-(--btn-muted)">
          {name}
          <span className={cn("text-(--btn-text)", fact, "text-[0.75rem]")}>
            {near && at !== undefined && write(at)}
          </span>
        </p>
        <div className="flex gap-2">
          <div
            aria-hidden
            className={cn("relative w-11 shrink-0 text-end text-(--btn-muted)", fact, "text-[0.6875rem]")}
          >
            {steps(low, high, sizes).map((value) => (
              <span
                key={value}
                className="absolute end-0 -translate-y-1/2 leading-none"
                style={{ top: `${y(value)}%` }}
              >
                {round(value)}
              </span>
            ))}
          </div>
          <div className="relative min-w-0 flex-1 border border-(--btn-line)" style={{ height }}>
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              fill="none"
              strokeLinejoin="round"
              className="absolute inset-0 size-full overflow-clip"
            >
              <path
                d={inside.map((hertz) => `M${x(hertz)} 0V100`).join("")}
                vectorEffect="non-scaling-stroke"
                strokeOpacity="0.5"
                className="stroke-(--btn-line)"
              />
              <path
                d={[
                  ...decades.map((hertz) => `M${x(hertz)} 0V100`),
                  ...steps(low, high, sizes).map((value) => `M0 ${y(value)}H100`),
                ].join("")}
                vectorEffect="non-scaling-stroke"
                className="stroke-(--btn-line)"
              />
              {marks.map((mark, index) => (
                <path
                  key={index}
                  d={`M${x(mark.hertz)} 0V100${of(mark) === undefined ? "" : `M0 ${y(of(mark)!)}H100`}`}
                  strokeDasharray="4 3"
                  vectorEffect="non-scaling-stroke"
                  className="stroke-(--btn-faint)"
                />
              ))}
              {path && (
                <path
                  d={`M${path}`}
                  strokeWidth="1.75"
                  vectorEffect="non-scaling-stroke"
                  className="kazi-draw stroke-(--btn-live)"
                />
              )}
            </svg>
            {near && (
              <span
                className="pointer-events-none absolute inset-y-0 w-px bg-(--btn-faint)"
                style={{ left: `${x(near.hertz)}%` }}
              />
            )}
            {near && at !== undefined && y(at) >= 0 && y(at) <= 100 && (
              <span
                className="pointer-events-none absolute size-2.5 -translate-1/2 rounded-full border-2 border-(--btn-panel) bg-(--btn-live)"
                style={{ left: `${x(near.hertz)}%`, top: `${y(at)}%` }}
              />
            )}
            {marks.map(
              (mark, index) =>
                of(mark) !== undefined && (
                  <span
                    key={index}
                    className="pointer-events-none absolute size-2 -translate-1/2 rounded-full border-[1.5px] border-(--btn-live) bg-(--btn-panel)"
                    style={{ left: `${x(mark.hertz)}%`, top: `${y(of(mark)!)}%` }}
                  />
                ),
            )}
          </div>
        </div>
      </div>
    );
  };
  if (points.length === 0)
    return (
      <div {...props} {...dress({ accent, theme, motion, corners, className, style }, panel, "w-full text-sm")}>
        <p className="p-10 text-center text-(--btn-muted)">{empty}</p>
      </div>
    );
  return (
    <div
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        panel,
        "@container w-full min-w-0 overflow-clip text-start text-sm",
      )}
    >
      <p aria-hidden className="flex items-baseline justify-between gap-4 border-b border-(--btn-line) px-4 py-3">
        <span className="font-medium">{label}</span>
        <span className={cn("text-(--btn-muted)", fact)}>{near && writeQuantity(near.hertz, "Hz")}</span>
      </p>
      <div dir="ltr" className="relative mx-4 mt-4 grid gap-4">
        <div aria-hidden className="contents">
          {plot(
            "Gain, dB",
            ({ gain }) => gain,
            gainRange ??
              fit(
                points.map(({ gain }) => gain),
                10,
              ),
            [5, 10, 20, 40, 60, 100],
            writeGain,
          )}
          {turned &&
            plot(
              "Phase, degrees",
              ({ phase }) => phase,
              phaseRange ??
                fit(
                  points.flatMap(({ phase }) => phase ?? []),
                  45,
                ),
              [15, 30, 45, 90, 180, 360],
              writePhase,
            )}
        </div>
        {/* One line for both plots. It covers them, but not the numbers beside them. */}
        <div
          {...cursor.plot}
          aria-label={label}
          aria-valuetext={said(near ?? points[points.length - 1])}
          className={cn("absolute inset-y-0 end-0 start-[3.25rem] cursor-crosshair touch-pan-y rounded-[2px]", line)}
        />
      </div>
      <div
        aria-hidden
        dir="ltr"
        className={cn("relative ms-[4.25rem] me-4 mt-2 mb-4 h-4 text-(--btn-muted)", fact, "text-[0.6875rem]")}
      >
        {decades.map((hertz, index) => (
          <span
            key={hertz}
            className={cn(
              "absolute whitespace-nowrap",
              // Every second one where they would touch.
              decades.length > 3 && index % 2 === 1 && "@max-md:hidden",
              x(hertz) < 4 ? "" : x(hertz) > 96 ? "-translate-x-full" : "-translate-x-1/2",
            )}
            style={{ left: `${x(hertz)}%` }}
          >
            {writeQuantity(hertz, "Hz")}
          </span>
        ))}
      </div>
      {foot}
    </div>
  );
}
