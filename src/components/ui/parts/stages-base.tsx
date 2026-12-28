"use client";

import { onScreen } from "@/lib/on-screen";
import { useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { rove } from "@/lib/rove";
import { fact, lineInside } from "./button-parts";
import { dress } from "./dress";

export type StageSpan = {
  /** Which stage it is in. */
  stage: string;
  /** When it starts and ends, in the same unit, such as minutes. */
  from: number;
  to: number;
};
export type StagesBaseProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** The stages, from the top. */
    stages?: readonly string[];
    /** When it was in which, in order. */
    spans?: readonly StageSpan[];
    /** What it shows. */
    label?: string;
    /** Writes a moment. */
    formatTime?: (at: number) => string;
    /** Writes how long. */
    formatLength?: (length: number) => string;
    /** How high each stage is, in pixels. */
    rowHeight?: number;
    /** Leaves out how long each stage took in all. */
    hideTotals?: boolean;
    /** What it says without spans. */
    empty?: ReactNode;
  };

const STAGES: readonly string[] = [];
const NONE: readonly StageSpan[] = [];
const hours = (minutes: number) => {
  const [hour, rest] = [Math.floor(minutes / 60), Math.round(minutes % 60)];
  return hour ? `${hour}h ${String(rest).padStart(2, "0")}m` : `${rest}m`;
};

export function StagesBase({
  stages = STAGES,
  spans = NONE,
  label = "Stages",
  formatTime = hours,
  formatLength = hours,
  rowHeight = 32,
  hideTotals = false,
  empty = "Nothing recorded",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  over,
  foot,
  ...props
}: StagesBaseProps & {
  /** Drawn over the rows. It gets the place of a moment, in percent. */
  over?: (part: (at: number) => number) => ReactNode;
  foot?: ReactNode;
}) {
  const [near, setNear] = useState<number | null>(null);
  const [stop, setStop] = useState(0);
  const shown = spans.filter(({ stage }) => stages.includes(stage));
  const start = shown[0]?.from ?? 0;
  const end = shown[shown.length - 1]?.to ?? 1;
  const x = (at: number) => ((at - start) / (end - start || 1)) * 100;
  const total = (stage: string) =>
    shown.filter((span) => span.stage === stage).reduce((sum, { from, to }) => sum + to - from, 0);
  const now = near === null ? undefined : shown[near];
  const say = ({ stage, from, to }: StageSpan) =>
    `${stage}, ${formatTime(from)} to ${formatTime(to)}, ${formatLength(to - from)}`;
  return (
    <div
      {...props}
      {...dress({ accent, theme, motion, corners, className, style }, "w-full min-w-0 text-start text-sm")}
    >
      <div className={cn("flex items-baseline justify-between gap-4", over ? "mb-5" : "mb-3")}>
        <span className="font-medium">{label}</span>
        <span aria-hidden className="min-w-0 truncate text-[0.8125rem] text-(--btn-muted)">
          {now ? say(now) : shown.length > 0 && formatLength(end - start)}
        </span>
      </div>
      {shown.length === 0 ? (
        <p className="border-y border-(--btn-line) py-10 text-center text-(--btn-muted)">{empty}</p>
      ) : (
        <div className="flex">
          <ul ref={onScreen} className="kazi-list m-0 shrink-0 list-none p-0 pe-4">
            {stages.map((stage) => (
              <li
                key={stage}
                className={cn(
                  "flex items-center justify-between gap-4 text-[0.8125rem] transition-colors duration-150",
                  now && now.stage !== stage ? "text-(--btn-muted)" : "text-(--btn-text)",
                )}
                style={{ height: rowHeight }}
              >
                <span>{stage}</span>
                {!hideTotals && <span className={cn("text-(--btn-muted)", fact)}>{formatLength(total(stage))}</span>}
              </li>
            ))}
          </ul>
          <div className="min-w-0 flex-1">
            <div
              dir="ltr"
              className="relative"
              onPointerLeave={() => setNear(null)}
              style={{ height: rowHeight * stages.length }}
            >
              {stages.map((stage, row) => (
                <span
                  key={stage}
                  aria-hidden
                  className="absolute inset-x-0 h-px bg-(--btn-line)"
                  style={{ top: (row + 0.5) * rowHeight }}
                />
              ))}
              {/* From one stage to the next. */}
              {shown.slice(1).map((span, index) => {
                const [a, b] = [stages.indexOf(shown[index].stage), stages.indexOf(span.stage)].sort((m, n) => m - n);
                return (
                  a !== b && (
                    <span
                      key={index}
                      aria-hidden
                      className="absolute w-px -translate-x-1/2 bg-(--btn-faint)"
                      style={{ left: `${x(span.from)}%`, top: (a + 0.5) * rowHeight, height: (b - a) * rowHeight }}
                    />
                  )
                );
              })}
              <ul
                role="list"
                aria-label={`${label}, in order`}
                onKeyDown={(event) => rove(event)}
                className="m-0 list-none p-0"
              >
                {shown.map((span, index) => (
                  <li key={index}>
                    <button
                      type="button"
                      data-item=""
                      tabIndex={index === stop ? 0 : -1}
                      aria-label={say(span)}
                      onPointerEnter={() => setNear(index)}
                      onFocus={() => {
                        setNear(index);
                        setStop(index);
                      }}
                      onBlur={() => setNear(null)}
                      className={cn("absolute min-w-0.5 cursor-default py-[calc(var(--row)*0.28)]", lineInside)}
                      style={
                        {
                          "--row": `${rowHeight}px`,
                          left: `${x(span.from)}%`,
                          width: `${x(span.to) - x(span.from)}%`,
                          top: stages.indexOf(span.stage) * rowHeight,
                          height: rowHeight,
                        } as React.CSSProperties
                      }
                    >
                      <span
                        className={cn(
                          "block size-full rounded-[min(0.1875rem,var(--btn-corner))] bg-(--btn-live) transition-opacity duration-150 motion-reduce:transition-none",
                          near !== null && near !== index && "opacity-35",
                        )}
                      />
                    </button>
                  </li>
                ))}
              </ul>
              {over?.(x)}
            </div>
            <div aria-hidden dir="ltr" className={cn("mt-1 flex justify-between gap-4 text-(--btn-muted)", fact)}>
              <span>{formatTime(start)}</span>
              <span>{formatTime(end)}</span>
            </div>
          </div>
        </div>
      )}
      {foot}
    </div>
  );
}
