"use client";

import { onScreen } from "@/lib/on-screen";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { fact } from "./parts/button-parts";
import { dress } from "./parts/dress";

export type SequenceStep = {
  id: string;
  /** What the step is called. */
  name: string;
  /** What runs while it is on. */
  does?: ReactNode;
  /** What has to be true to go on from here. */
  until?: string;
  /** Whether that is true now. */
  met?: boolean;
};
/** Steps that run side by side. It goes on once all of them are done. */
export type SequenceSplit = { together: readonly SequenceStep[]; until?: string; met?: boolean };

export type SequenceChartProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** The steps, from the top. */
    steps?: readonly (SequenceStep | SequenceSplit)[];
    /** The id of the step that runs, or more than one of a split. */
    at?: string | readonly string[];
    /** The name of the step it goes back to after the last one. */
    backTo?: string;
    /** What it is, for screen readers. */
    label?: string;
    /** What it says without steps. */
    empty?: ReactNode;
  };

const NONE: readonly (SequenceStep | SequenceSplit)[] = [];
const Rail = ({ className }: { className?: string }) => (
  <span aria-hidden className={cn("mx-auto block h-3 w-px bg-(--btn-faint)", className)} />
);

export function SequenceChart({
  steps = NONE,
  at,
  backTo,
  label = "Sequence",
  empty = "No steps",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: SequenceChartProps) {
  const active = new Set(at === undefined ? [] : typeof at === "string" ? [at] : at);
  const block = ({ id, name, does }: SequenceStep, number: string) => {
    const runs = active.has(id);
    return (
      <div
        key={id}
        aria-current={runs ? "step" : undefined}
        className={cn(
          "relative flex min-w-0 items-stretch border bg-(--btn-panel) text-start transition-colors duration-200 motion-reduce:transition-none",
          "rounded-[min(0.375rem,var(--btn-corner))]",
          runs ? "border-(--btn-live)" : "border-(--btn-line)",
        )}
      >
        <span
          aria-hidden
          className={cn(
            "grid w-9 shrink-0 place-items-center rounded-s-[inherit] border-e transition-colors duration-200 motion-reduce:transition-none",
            fact,
            runs
              ? "border-(--btn-live) bg-(--btn-live-solid) text-(--btn-live-on)"
              : "border-(--btn-line) text-(--btn-muted)",
          )}
        >
          {number}
        </span>
        <span className="min-w-0 px-3 py-2">
          <span className={cn("block text-pretty", runs && "font-medium")}>
            {name}
            {runs && <span className="sr-only">, running now</span>}
          </span>
          {does && <span className="block text-[0.8125rem] text-pretty text-(--btn-muted)">{does}</span>}
        </span>
      </div>
    );
  };
  /** The bar across the line, with what it waits for beside it. */
  const gate = (until: string, met: boolean, waits: boolean) => (
    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
      <span />
      <span className="flex flex-col items-center" aria-hidden>
        <Rail />
        <span className={cn("w-7", met ? "h-1 bg-(--btn-live)" : "h-px bg-(--btn-muted)")} />
        <Rail />
      </span>
      <span className={cn("text-[0.8125rem] text-pretty", waits ? "text-(--btn-text)" : "text-(--btn-muted)")}>
        <span className="sr-only">Goes on when: </span>
        {until}
        {waits && <span className={cn("ms-2 text-(--btn-muted)", fact)}>{met ? "true" : "waiting"}</span>}
      </span>
    </div>
  );
  const numbers = steps.map(
    (_, index) =>
      steps.slice(0, index).reduce((sum, step) => sum + ("together" in step ? step.together.length : 1), 0) + 1,
  );
  return (
    <div
      role="group"
      aria-label={label}
      {...props}
      {...dress({ accent, theme, motion, corners, className, style }, "w-full min-w-0 text-start text-sm")}
    >
      {steps.length === 0 ? (
        <p className="p-10 text-center text-(--btn-muted)">{empty}</p>
      ) : (
        <ol ref={onScreen} role="list" className="kazi-list m-0 list-none p-0">
          {steps.map((step, index) => {
            const split = "together" in step;
            const last = index === steps.length - 1;
            const runs = split ? step.together.some(({ id }) => active.has(id)) : active.has(step.id);
            return (
              <li key={split ? index : step.id}>
                {split ? (
                  <div
                    role="group"
                    aria-label="At the same time"
                    className="border-y-[3px] border-double border-(--btn-muted) py-3"
                  >
                    <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(10rem,100%),1fr))]">
                      {step.together.map((each, place) => block(each, String(numbers[index] + place)))}
                    </div>
                  </div>
                ) : (
                  <div className="mx-auto w-fit max-w-full min-w-48">{block(step, String(numbers[index]))}</div>
                )}
                {step.until ? gate(step.until, Boolean(step.met), runs) : !last && <Rail className="h-6" />}
              </li>
            );
          })}
        </ol>
      )}
      {backTo && steps.length > 0 && (
        <p className="flex items-center justify-center gap-2 text-[0.8125rem] text-(--btn-muted)">
          <svg
            aria-hidden
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path d="M12.5 13.5V6.5H3.5M6.5 3.5L3.5 6.5L6.5 9.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Back to {backTo}
        </p>
      )}
    </div>
  );
}
