"use client";

import { onScreen } from "@/lib/on-screen";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { fact, line } from "./button-parts";
import { dress } from "./dress";
import { usePlotCursor } from "./plot-cursor";

export type Signal = {
  id: string;
  /** What is recorded. */
  name: string;
  /** What a number is counted in. */
  unit?: string;
  /** Each change, as the moment and what it is from then on: on or off, or a number. */
  changes: readonly (readonly [number, boolean | number])[];
};
export type SignalsBaseProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** What was recorded, a lane for each. */
    signals?: readonly Signal[];
    /** The moment it starts. */
    from?: number;
    /** The moment it ends. */
    to?: number;
    /** What it is, for screen readers. */
    label?: string;
    /** Writes a moment. */
    formatTime?: (at: number) => string;
    /** Writes a number. */
    format?: (value: number) => string;
    /** How high a lane is, in pixels. */
    laneHeight?: number;
    /** The words for on and off. */
    words?: { on?: string; off?: string };
    /** What it says without signals. */
    empty?: ReactNode;
  };

const NONE: readonly Signal[] = [];
const plain = (value: number) => value.toLocaleString("en-US", { maximumFractionDigits: 1 });
const ms = (at: number) => `${plain(at)} ms`;

/** What it was at a moment. */
export const signalAt = ({ changes }: Signal, at: number) => {
  let now: boolean | number | undefined;
  for (const [moment, value] of changes) {
    if (moment > at) break;
    now = value;
  }
  return now;
};

export function SignalsBase({
  signals = NONE,
  from,
  to,
  label = "Recording",
  formatTime = ms,
  format = plain,
  laneHeight = 36,
  words,
  empty = "Nothing recorded",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  over,
  foot,
  onKey,
  ...props
}: SignalsBaseProps & {
  /** Drawn over the lanes. It gets the place of a moment, in percent. */
  over?: (part: (at: number) => number) => ReactNode;
  /** Under the lanes. It gets the moment someone points at. */
  foot?: (at: number | null) => ReactNode;
  /** Runs for each press on the plot, and each Enter, with the moment. */
  onKey?: (at: number) => void;
}) {
  const say = { on: "on", off: "off", ...words };
  const moments = signals.flatMap(({ changes }) => changes.map(([at]) => at));
  const start = from ?? (moments.length ? Math.min(...moments) : 0);
  const end = to ?? (moments.length ? Math.max(...moments) : 1);
  const cursor = usePlotCursor(start, end);
  const x = (at: number) => ((Math.min(end, Math.max(start, at)) - start) / (end - start || 1)) * 100;
  const shown = cursor.at ?? end;
  const tell = (signal: Signal) => {
    const value = signalAt(signal, shown);
    if (value === undefined) return "–";
    if (typeof value === "boolean") return value ? say.on : say.off;
    return `${format(value)}${signal.unit ? ` ${signal.unit}` : ""}`;
  };
  const draw = (signal: Signal) => {
    const numbers = signal.changes.flatMap(([, value]) => (typeof value === "number" ? [value] : []));
    const [least, most] = numbers.length ? [Math.min(...numbers), Math.max(...numbers)] : [0, 1];
    const y = (value: boolean | number) =>
      typeof value === "boolean" ? (value ? 22 : 78) : 78 - ((value - least) / (most - least || 1)) * 56;
    let path = "";
    let fill = "";
    let last: boolean | number | undefined;
    const list = signal.changes.filter(([at]) => at <= end);
    list.forEach(([at, value], index) => {
      const [left, right] = [x(at), x(list[index + 1]?.[0] ?? end)];
      if (last === undefined) path += `M${left} ${y(value)}H${right}`;
      else if (typeof value === "number") path += `L${left} ${y(value)}${index === list.length - 1 ? `H${right}` : ""}`;
      else path += `V${y(value)}H${right}`;
      if (value === true) fill += `M${left} 22H${right}V78H${left}Z`;
      last = value;
    });
    // A number goes in a line from one to the next. It does not wait and jump.
    if (typeof last === "number") path = path.replace(/^(M\S+ \S+)H\S+?(?=L|$)/, "$1");
    return { path, fill };
  };
  return (
    <div
      {...props}
      {...dress({ accent, theme, motion, corners, className, style }, "w-full min-w-0 text-start text-sm")}
    >
      {signals.length === 0 ? (
        <p className="p-10 text-center text-(--btn-muted)">{empty}</p>
      ) : (
        <>
          <div className="flex">
            <ul ref={onScreen} aria-hidden className="kazi-list m-0 max-w-[50%] shrink-0 list-none p-0 pe-4">
              {signals.map((signal) => (
                <li
                  key={signal.id}
                  className="flex items-center justify-between gap-2 border-t sm:gap-4 border-(--btn-line) first:border-t-transparent"
                  style={{ height: laneHeight }}
                >
                  <span className="truncate">{signal.name}</span>
                  <span className={cn("text-end sm:min-w-12 text-(--btn-muted)", fact)}>{tell(signal)}</span>
                </li>
              ))}
            </ul>
            <div
              {...cursor.plot}
              aria-label={label}
              aria-valuetext={`${formatTime(shown)}: ${signals.map((signal) => `${signal.name} ${tell(signal)}`).join(", ")}`}
              dir="ltr"
              onPointerUp={() => cursor.at !== null && onKey?.(cursor.at)}
              onKeyDown={(event) => {
                if (onKey && (event.key === "Enter" || event.key === " ")) {
                  event.preventDefault();
                  onKey(shown);
                } else cursor.plot.onKeyDown(event);
              }}
              className={cn("relative min-w-0 flex-1 cursor-crosshair touch-pan-y rounded-[2px]", line)}
            >
              {signals.map((signal) => {
                const { path, fill } = draw(signal);
                return (
                  <div
                    key={signal.id}
                    className="border-t border-(--btn-line) first:border-t-transparent"
                    style={{ height: laneHeight }}
                  >
                    <svg
                      aria-hidden
                      viewBox="0 0 100 100"
                      preserveAspectRatio="none"
                      fill="none"
                      className="block size-full overflow-visible"
                    >
                      {fill && <path d={fill} className="fill-(--btn-soft-hover)" />}
                      <path
                        d={path}
                        strokeWidth="1.5"
                        vectorEffect="non-scaling-stroke"
                        className="stroke-(--btn-live)"
                      />
                    </svg>
                  </div>
                );
              })}
              {over?.(x)}
              {cursor.at !== null && (
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-y-0 w-px bg-(--btn-live)"
                  style={{ left: `${x(cursor.at)}%` }}
                />
              )}
            </div>
          </div>
          <div aria-hidden className={cn("mt-2 flex justify-between gap-4 text-(--btn-muted)", fact)}>
            <span className={cursor.at === null ? undefined : "text-(--btn-text)"}>
              {formatTime(cursor.at ?? start)}
            </span>
            <span>{formatTime(end)}</span>
          </div>
          {foot?.(cursor.at)}
        </>
      )}
    </div>
  );
}
