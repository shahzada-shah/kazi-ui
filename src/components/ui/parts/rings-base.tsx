"use client";

import { useRef, type ComponentProps, type ReactNode } from "react";
import { useInView } from "@/hooks/use-in-view";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { fact, useStill } from "./button-parts";
import { shades } from "./chart-parts";
import { dress } from "./dress";

export type ActivityRing = {
  label: string;
  /** How far it is. */
  value: number;
  /** What closes the ring. Left out, it is 100. */
  goal?: number;
  /** What is counted, such as `trips`. */
  unit?: string;
};

export type RingsBaseProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** Two to four goals, the outer ring first. */
    rings?: readonly ActivityRing[];
    /** What they are about, for screen readers. */
    label?: string;
    /** How wide the rings are, in pixels. */
    size?: number;
    /** Where the words stand. */
    legend?: "side" | "below" | "none";
    /** Writes a number. */
    format?: (value: number) => string;
  };

export const partOf = ({ value, goal = 100 }: ActivityRing) => (goal > 0 ? Math.max(0, value / goal) : 0);
const written = (value: number) => value.toLocaleString("en-US");

/** The rings on their own. Past the goal they go round once more, over themselves. */
export function Rings({
  rings,
  size,
  seen,
  still,
  lit,
  over,
}: {
  rings: readonly ActivityRing[];
  size: number;
  seen: boolean;
  still: boolean;
  lit?: number | null;
  over?: (index: number, radius: number, thick: number) => ReactNode;
}) {
  const thick = Math.min(11, 34 / rings.length);
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      aria-hidden
      className="block shrink-0 -rotate-90 overflow-visible rtl:-scale-y-100"
    >
      {rings.map((ring, index) => {
        const radius = 50 - thick / 2 - index * (thick + 2);
        const part = Math.min(1, partOf(ring));
        const faded = lit !== undefined && lit !== null && lit !== index;
        return (
          <g
            key={ring.label}
            fill="none"
            strokeWidth={thick}
            className={cn(!still && "transition-opacity duration-200", faded && "opacity-30")}
          >
            <circle cx="50" cy="50" r={radius} className="stroke-(--btn-soft)" />
            {part > 0 && (
              <circle
                cx="50"
                cy="50"
                r={radius}
                pathLength="100"
                strokeLinecap="round"
                strokeDasharray="100 200"
                strokeDashoffset={seen || still ? 100 - part * 100 : 100}
                style={{ stroke: "var(--btn-tone)", strokeOpacity: shades[index] }}
                className={cn(
                  !still && "transition-[stroke-dashoffset] duration-600 ease-[cubic-bezier(0.22,1,0.36,1)]",
                )}
              />
            )}
            {over?.(index, radius, thick)}
          </g>
        );
      })}
    </svg>
  );
}

export function RingsBase({
  rings = [],
  label = "Goals",
  size = 144,
  legend = "side",
  format = written,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  lit,
  over,
  middle,
  row,
  under,
  ...props
}: RingsBaseProps & {
  lit?: number | null;
  /** Drawn over a ring, to press it. */
  over?: (index: number, radius: number, thick: number) => ReactNode;
  middle?: ReactNode;
  /** Draws a line of the words in place of the plain one. It gets the plain one. */
  row?: (index: number, plain: ReactNode) => ReactNode;
  under?: ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const seen = useInView(box, { once: true });
  const still = useStill(motion);
  const few = rings.slice(0, 4);
  return (
    <div
      {...props}
      ref={box}
      role="group"
      aria-label={label}
      {...dress({ accent, theme, motion, corners, className, style }, "inline-grid max-w-full gap-6 text-start")}
    >
      <div
        className={cn(
          "flex min-w-0 items-center gap-6",
          legend === "below" && "flex-col",
          legend === "side" && "flex-wrap",
        )}
      >
        <div className="relative shrink-0">
          <Rings rings={few} size={size} seen={seen} still={still} lit={lit} over={over} />
          {middle && (
            <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">{middle}</div>
          )}
        </div>
        <ul className={cn("m-0 grid min-w-0 list-none gap-2.5 p-0 text-sm", legend === "none" && "sr-only")}>
          {few.map((ring, index) => {
            const plain = (
              <>
                <span
                  aria-hidden
                  className="size-2.5 shrink-0 rounded-full bg-(--btn-tone)"
                  style={{ opacity: shades[index] }}
                />
                <span className="grid min-w-0">
                  <span className="flex items-baseline gap-2">
                    <span className="truncate font-medium">{ring.label}</span>
                    <span className={fact}>{Math.round(partOf(ring) * 100)}%</span>
                  </span>
                  <span className={cn("text-(--btn-muted)", fact)}>
                    {format(ring.value)} of {format(ring.goal ?? 100)}
                    {ring.unit && ` ${ring.unit}`}
                  </span>
                </span>
              </>
            );
            return (
              <li key={ring.label} className="min-w-0">
                {row?.(index, plain) ?? <span className="flex items-center gap-3">{plain}</span>}
              </li>
            );
          })}
        </ul>
      </div>
      {under}
    </div>
  );
}
