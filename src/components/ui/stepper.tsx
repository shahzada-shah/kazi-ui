"use client";

import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import type { ButtonSize } from "./parts/button-props";
import { useStill } from "./parts/button-parts";
import { StepDot, StepLine, stepSizes, stepState } from "./parts/step-parts";
import { dress } from "./parts/dress";

export type StepperProps = Omit<ComponentProps<"ol">, "children"> &
  Look & {
    /** What each step is called, in order. */
    steps?: readonly string[];
    /** The step people are at, from 0. Those before it are done. As many as there are means all of them. */
    value?: number;
    /** Steps under each other. */
    vertical?: boolean;
    /** How large it is. */
    size?: ButtonSize;
    /** What it is about, for screen readers. */
    label?: string;
    /** What a screen reader says after a step that is done. */
    doneLabel?: string;
  };

export function Stepper({
  steps = [],
  value = 0,
  vertical = false,
  size = "medium",
  label = "Steps",
  doneLabel = "done",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: StepperProps) {
  const still = useStill(motion);
  return (
    <ol
      role="list"
      aria-label={label}
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "flex w-full min-w-0 list-none text-start",
        stepSizes[size],
        vertical ? "flex-col" : "items-start",
      )}
    >
      {steps.map((step, index) => {
        const state = stepState(index, value);
        const last = index === steps.length - 1;
        const words = (
          <span
            className={cn(
              "transition-colors duration-300",
              state === "upcoming" ? "text-(--btn-muted)" : "font-medium",
            )}
          >
            {step}
            {state === "done" && <span className="sr-only">, {doneLabel}</span>}
          </span>
        );
        return vertical ? (
          <li key={index} aria-current={state === "current" ? "step" : undefined} className="flex gap-3">
            <span className="flex flex-col items-center gap-1.5">
              <StepDot index={index} state={state} still={still} />
              {!last && <StepLine vertical still={still} done={state === "done"} />}
            </span>
            <span className={cn("flex min-h-(--dot) items-center self-start leading-snug", !last && "mb-6")}>
              {words}
            </span>
          </li>
        ) : (
          <li
            key={index}
            aria-current={state === "current" ? "step" : undefined}
            className={cn("min-w-0", !last && "flex-1")}
          >
            <span className="flex items-center gap-2">
              <StepDot index={index} state={state} still={still} />
              {!last && (
                <span className="me-2 flex flex-1">
                  <StepLine vertical={false} still={still} done={state === "done"} />
                </span>
              )}
            </span>
            <span className="mt-2 block pe-2 leading-snug text-pretty">{words}</span>
          </li>
        );
      })}
    </ol>
  );
}
