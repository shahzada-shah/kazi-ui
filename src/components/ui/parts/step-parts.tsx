"use client";

import { cn } from "@/lib/cn";

export const stepSizes = {
  small: "text-[0.75rem] [--dot:1.25rem]",
  medium: "text-[0.8125rem] [--dot:1.625rem]",
  large: "text-sm [--dot:2rem]",
};
export type StepState = "done" | "current" | "upcoming";
export const stepState = (index: number, value: number): StepState =>
  index < value ? "done" : index === value ? "current" : "upcoming";

/** The number of a step, or a check that draws itself once it is done. */
export const StepDot = ({ index, state, still = false }: { index: number; state: StepState; still?: boolean }) => (
  <span
    aria-hidden
    className={cn(
      "grid size-(--dot) shrink-0 place-items-center rounded-(--btn-corner) border font-mono text-[0.875em] tabular-nums transition-colors duration-300",
      {
        done: "border-(--btn-live-solid) bg-(--btn-live-solid) text-(--btn-live-on)",
        current: "border-(--btn-live) bg-(--btn-panel) text-(--btn-tone)",
        upcoming: "border-(--btn-line) text-(--btn-muted)",
      }[state],
    )}
  >
    {state !== "done" && <span className="col-start-1 row-start-1">{index + 1}</span>}
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="col-start-1 row-start-1 size-[1.3em]"
    >
      <path
        d="m3.75 8.5 2.9 2.9 5.6-6.3"
        pathLength={1}
        strokeDasharray="1 2"
        className={cn(
          !still &&
            state === "done" &&
            "transition-[stroke-dashoffset] delay-150 duration-300 ease-out motion-reduce:transition-none",
        )}
        style={{ strokeDashoffset: state === "done" ? 0 : 1, opacity: state === "done" ? 1 : 0 }}
      />
    </svg>
  </span>
);

/** The line to the next step. It fills once this one is done. */
export const StepLine = ({ done, still, vertical }: { done: boolean; still: boolean; vertical: boolean }) => (
  <span
    aria-hidden
    className={cn(
      "relative block overflow-hidden rounded-full bg-(--btn-line)",
      vertical ? "w-px flex-1" : "h-px min-w-3 flex-1",
    )}
  >
    <span
      className={cn(
        "absolute inset-0 bg-(--btn-live)",
        vertical ? "origin-top" : "origin-left rtl:origin-right",
        !still && "transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
      )}
      style={{ transform: done ? "none" : vertical ? "scaleY(0)" : "scaleX(0)" }}
    />
  </span>
);
