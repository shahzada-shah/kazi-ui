"use client";

import { onScreen } from "@/lib/on-screen";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { fact, lineInside } from "./parts/button-parts";
import { dress } from "./parts/dress";
import { StateMark, type RunLabels, type RunState } from "./parts/state-mark";

export type LineStage = {
  id: string;
  name: string;
  /** Where it stands. */
  state?: RunState;
  /** A quieter line under it, such as who works on it. */
  detail?: ReactNode;
  /** How many wait in front of it. */
  waiting?: number;
};
/** Work that was sent back to an earlier stage. */
export type LineReturn = {
  /** The stage that sent it back. */
  from: string;
  /** The stage it went to. */
  to: string;
  /** How often. */
  count?: number;
  /** Why, in a few words. */
  label?: string;
};
export type StageLineProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** The stages, in order. */
    stages?: readonly LineStage[];
    /** What was sent back. Each has a line of its own under the stages. */
    returns?: readonly LineReturn[];
    /** What it is, for screen readers. */
    label?: string;
    /** The one that is picked. */
    selected?: string;
    /** Makes the stages buttons. It gets the id of the one that was pressed. */
    onStagePress?: (id: string) => void;
    /** What the states are called, for screen readers. */
    words?: RunLabels;
    /** What it says without stages. */
    empty?: ReactNode;
  };

const NONE: readonly LineStage[] = [];
const ALWAYS: readonly LineReturn[] = [];
const LANE = 26;

export function StageLine({
  stages = NONE,
  returns = ALWAYS,
  label = "Stages",
  selected,
  onStagePress,
  words,
  empty = "No stages yet",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: StageLineProps) {
  const places = new Map(stages.map(({ id }, index) => [id, index]));
  const middle = (index: number) => ((index + 0.5) / stages.length) * 100;
  const back = returns.filter(({ from, to }) => places.has(from) && places.has(to) && from !== to);
  const nameOf = (id: string) => stages[places.get(id)!].name;
  return (
    <div
      role="group"
      aria-label={label}
      // It scrolls sideways where there is no room, also with the arrow keys.
      tabIndex={0}
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "w-full min-w-0 overflow-x-auto text-start text-sm outline-none",
        lineInside,
      )}
    >
      {stages.length === 0 ? (
        <p className="p-10 text-center text-(--btn-muted)">{empty}</p>
      ) : (
        <div style={{ minWidth: stages.length * 104 }}>
          <ol ref={onScreen} role="list" className="kazi-list m-0 flex list-none p-0">
            {stages.map((stage, index) => {
              const { id, name, state = "waiting", detail, waiting } = stage;
              const reached = state !== "waiting";
              const inside = (
                <>
                  <span className="flex">
                    <StateMark state={state} labels={words} />
                  </span>
                  <span className="mt-2 block w-full min-w-0 px-1 text-center">
                    <span
                      className={cn(
                        "block truncate",
                        state === "current" ? "font-medium" : !reached && "text-(--btn-muted)",
                      )}
                    >
                      {name}
                    </span>
                    {detail && <span className="block truncate text-xs text-(--btn-muted)">{detail}</span>}
                    {waiting !== undefined && waiting > 0 && (
                      <span className={cn("block text-(--btn-muted)", fact)}>{waiting} waiting</span>
                    )}
                  </span>
                </>
              );
              const shape = cn(
                "flex w-full flex-col items-center rounded-[min(0.625rem,var(--btn-corner))] pt-2 pb-2",
                selected === id && "bg-(--btn-soft)",
              );
              return (
                <li
                  key={id}
                  className="relative min-w-0 flex-1"
                  aria-current={state === "current" ? "step" : undefined}
                >
                  {index > 0 && (
                    <span
                      aria-hidden
                      className={cn(
                        "absolute end-1/2 top-[calc(1rem-0.5px)] z-1 w-[calc(100%-2.25rem)] -translate-x-[1.125rem] rtl:translate-x-[1.125rem]",
                        reached ? "h-px bg-(--btn-live)" : "border-t border-dashed border-(--btn-faint)",
                      )}
                    />
                  )}
                  {onStagePress ? (
                    <button
                      type="button"
                      aria-pressed={selected === id}
                      onClick={() => onStagePress(id)}
                      className={cn(
                        shape,
                        "cursor-default transition-colors duration-150 hover:bg-(--btn-soft)",
                        lineInside,
                      )}
                    >
                      {inside}
                    </button>
                  ) : (
                    <div className={shape}>{inside}</div>
                  )}
                </li>
              );
            })}
          </ol>
          {back.length > 0 && (
            <ul
              ref={onScreen}
              role="list"
              aria-label="Sent back"
              className="kazi-list relative m-0 mt-1 list-none p-0"
              style={{ height: back.length * LANE + 18 }}
            >
              {back.map(({ from, to, count = 1, label: why }, index) => {
                const [a, b] = [middle(places.get(to)!), middle(places.get(from)!)];
                const [left, right] = a < b ? [a, b] : [b, a];
                return (
                  <li key={index}>
                    <span
                      aria-hidden
                      className="absolute rounded-b-[min(0.5rem,var(--btn-corner))] border border-t-0 border-(--btn-faint)"
                      style={{
                        insetInlineStart: `${left}%`,
                        width: `${right - left}%`,
                        top: 0,
                        height: (index + 0.6) * LANE,
                      }}
                    />
                    {/* It points at where the work went. */}
                    <svg
                      aria-hidden
                      width="8"
                      height="6"
                      viewBox="0 0 8 6"
                      className="absolute -top-0.5 -translate-x-1/2 fill-(--btn-muted) rtl:translate-x-1/2"
                      style={{ insetInlineStart: `${a}%` }}
                    >
                      <path d="M4 0L8 6H0Z" />
                    </svg>
                    <span
                      className="absolute max-w-48 -translate-x-1/2 truncate px-1 pt-0.5 text-xs text-(--btn-muted) rtl:translate-x-1/2"
                      style={{ insetInlineStart: `${(left + right) / 2}%`, top: (index + 0.6) * LANE }}
                    >
                      <span className="sr-only">
                        From {nameOf(from)} back to {nameOf(to)}:{" "}
                      </span>
                      {why ? `${why} ` : ""}
                      <span className={fact}>{count}×</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
