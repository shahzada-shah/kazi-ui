"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { fact, useStill } from "./parts/button-parts";
import { dress } from "./parts/dress";
import { ChevronLeftIcon, ChevronRightIcon } from "./parts/signs";

export type CompassMark = {
  id: string;
  /** What it is. */
  label: string;
  /** Which way it is, in degrees from north. */
  bearing: number;
  /** How far it is, in your own words, such as `120 m`. */
  distance?: string;
  icon?: ReactNode;
};
export type CompassProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** Which way someone looks, in degrees from north. */
    heading?: number;
    /** What stands around. What is out of view waits at the edge. */
    marks?: readonly CompassMark[];
    /** How many degrees it shows. */
    span?: number;
    /** What it is, for screen readers. */
    label?: string;
    /** Leaves out the number under it. */
    hideHeading?: boolean;
    /** What the eight directions are called, from north to the right. */
    directions?: readonly string[];
  };

const NONE: readonly CompassMark[] = [];
const WAYS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
const whole = (degrees: number) => ((Math.round(degrees) % 360) + 360) % 360;
/** The short way from one direction to another, from -180 to 180. */
const between = (from: number, to: number) => ((((to - from) % 360) + 540) % 360) - 180;

export function Compass({
  heading = 0,
  marks = NONE,
  span = 140,
  label = "Compass",
  hideHeading = false,
  directions = WAYS,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: CompassProps) {
  const still = useStill(motion);
  const x = (off: number) => 50 + (off / span) * 100;
  // Only what can be seen is drawn. A line that comes in is new, so none ever runs across.
  const lines = Array.from({ length: 24 }, (_, index) => ({
    at: index * 15,
    off: between(heading, index * 15),
  })).filter(({ off }) => Math.abs(off) <= span / 2 + 8);
  const way = directions[Math.round(whole(heading) / 45) % 8];
  const glide = !still && "transition-[left] duration-200 ease-out";
  const around = marks.map((mark) => ({ ...mark, off: between(heading, mark.bearing) }));
  const said = [
    `${label}: ${whole(heading)} degrees, ${way}`,
    ...around.map(({ label: name, off, distance }) => {
      const turn = Math.abs(Math.round(off));
      return `${name} ${turn < 3 ? "straight ahead" : `${turn} degrees to the ${off < 0 ? "left" : "right"}`}${distance ? `, ${distance}` : ""}`;
    }),
  ].join(". ");
  return (
    <div
      role="img"
      aria-label={said}
      {...props}
      {...dress({ accent, theme, motion, corners, className, style }, "w-full min-w-0 text-center text-sm")}
    >
      <div dir="ltr" className="relative h-16 overflow-hidden">
        <div className="absolute inset-0 [mask-image:linear-gradient(to_right,transparent,#000_14%,#000_86%,transparent)]">
          {lines.map(({ at, off }) => {
            const main = at % 90 === 0;
            const named = at % 45 === 0;
            return (
              <span
                key={at}
                className={cn(
                  "absolute bottom-0 flex h-7 -translate-x-1/2 flex-col items-center justify-between",
                  glide,
                )}
                style={{ left: `${x(off)}%` }}
              >
                <span
                  className={cn(
                    "flex h-3.5 items-center leading-none",
                    main ? "font-medium" : "text-[0.6875rem] text-(--btn-muted)",
                    !named && cn(fact, "text-[0.625rem]"),
                  )}
                >
                  {named ? directions[at / 45] : at}
                </span>
                <span
                  className={cn(
                    "w-px",
                    main ? "h-2.5 bg-(--btn-live)" : named ? "h-2 bg-(--btn-muted)" : "h-1.5 bg-(--btn-faint)",
                  )}
                />
              </span>
            );
          })}
        </div>
        <span className="absolute bottom-0 left-1/2 h-3.5 w-0.5 -translate-x-1/2 rounded-full bg-(--btn-live)" />
        {around.map(({ id, label: name, off, icon, distance }) => {
          const edge = Math.abs(off) > span / 2 - 6;
          return (
            <span
              key={id}
              className={cn("absolute top-0 flex h-5 -translate-x-1/2 items-center gap-1 whitespace-nowrap", glide)}
              style={{
                left: edge ? undefined : `${x(off)}%`,
                ...(edge && { left: off < 0 ? "1rem" : "calc(100% - 1rem)" }),
              }}
            >
              {edge ? (
                <span className="flex items-center text-(--btn-muted) [&_svg]:size-4">
                  {off < 0 && <ChevronLeftIcon />}
                  {icon ?? <span className="size-1.5 rotate-45 bg-current" />}
                  {off >= 0 && <ChevronRightIcon />}
                </span>
              ) : (
                <>
                  <span className="[&_svg]:size-4">
                    {icon ?? <span className="block size-2 rotate-45 bg-(--btn-live)" />}
                  </span>
                  {Math.abs(off) < span / 6 && (
                    <span className="text-xs">
                      {name}
                      {distance && <span className="ms-1 text-(--btn-muted) tabular-nums">{distance}</span>}
                    </span>
                  )}
                </>
              )}
            </span>
          );
        })}
      </div>
      {!hideHeading && (
        <p className={cn("mt-1.5", fact)}>
          {String(whole(heading)).padStart(3, "0")}° <span className="text-(--btn-muted)">{way}</span>
        </p>
      )}
    </div>
  );
}
