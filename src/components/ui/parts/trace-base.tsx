"use client";

import { onScreen } from "@/lib/on-screen";
import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { useKept } from "@/hooks/use-kept";
import { lineInside, useStill } from "./button-parts";
import { Reveal } from "./reveal";
import { ChevronDownIcon } from "./signs";
import { StateMark, type RunLabels, type RunState } from "./state-mark";
import { dress } from "./dress";

export type TraceStep = {
  id: string;
  label: ReactNode;
  /** A few words more. */
  detail?: ReactNode;
  state?: RunState;
};

export type TraceBaseProps<Step extends TraceStep = TraceStep> = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** The steps so far, in order. */
    steps?: readonly Step[];
    /** What it is doing, or what it did. It is read out when it changes. */
    status?: string;
    /** Whether the steps show, when you keep it yourself. */
    open?: boolean;
    /** Whether they show at the start. */
    defaultOpen?: boolean;
    /** Called when it opens or closes. */
    onOpenChange?: (open: boolean) => void;
    /** What screen readers hear for the marks. */
    labels?: RunLabels;
  };

export function TraceBase<Step extends TraceStep>({
  steps,
  status = "Thinking",
  open,
  defaultOpen = false,
  onOpenChange,
  labels,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  aside,
  under,
  ...props
}: TraceBaseProps<Step> & {
  /** Stands at the end of a step. */
  aside?: (step: Step) => ReactNode;
  /** Stands under a step. */
  under?: (step: Step) => ReactNode;
}) {
  const id = useId();
  const still = useStill(motion);
  const [shows, setShows] = useKept(open, defaultOpen, onOpenChange);
  const list = steps ?? [];
  const busy = list.some(({ state }) => state === "current");
  return (
    <div
      {...props}
      {...dress({ accent, theme, motion, corners, className, style }, "w-full min-w-0 text-start text-sm")}
    >
      <button
        type="button"
        aria-expanded={shows}
        aria-controls={id}
        onClick={() => setShows(!shows)}
        className={cn(
          "-ms-1.5 flex max-w-full cursor-pointer items-center gap-2 rounded-[min(0.5rem,var(--btn-corner))] px-1.5 py-1 text-(--btn-muted) transition-colors duration-150 hover:text-(--btn-text)",
          lineInside,
        )}
      >
        {busy && <StateMark state="current" labels={{ current: "" }} />}
        <span className="truncate font-medium">{status}</span>
        <ChevronDownIcon
          size={14}
          className={cn("shrink-0", !still && "transition-transform duration-200", shows && "rotate-180")}
        />
      </button>
      <span role="status" className="sr-only">
        {status}
      </span>
      <Reveal open={shows} still={still} id={id}>
        <ol ref={onScreen} className="kazi-list pt-2">
          {list.map((step, index) => (
            <li
              key={step.id}
              aria-current={step.state === "current" ? "step" : undefined}
              className="relative flex min-w-0 gap-2.5 pb-3 last:pb-1"
            >
              {index < list.length - 1 && (
                <span aria-hidden className="absolute start-2 top-5 bottom-0 w-px bg-(--btn-line)" />
              )}
              <StateMark state={step.state ?? "done"} labels={labels} className="mt-0.5" />
              <div className="min-w-0 flex-1">
                <div className="flex min-w-0 items-baseline gap-3">
                  <span
                    className={cn(
                      "min-w-0 flex-1 text-pretty",
                      step.state === "current" ? "font-medium" : "text-(--btn-muted)",
                    )}
                  >
                    {step.label}
                  </span>
                  {aside?.(step)}
                </div>
                {step.detail && (
                  <div className="mt-0.5 text-[0.8125rem] text-pretty text-(--btn-muted)">{step.detail}</div>
                )}
                {under?.(step)}
              </div>
            </li>
          ))}
        </ol>
      </Reveal>
    </div>
  );
}
