"use client";

import { cn } from "@/lib/cn";
import { Spinner } from "./button-parts";
import { CheckIcon } from "./signs";

export type RunState = "done" | "current" | "waiting" | "failed";
export type RunLabels = Partial<Record<RunState, string>>;

const words: Required<RunLabels> = { done: "Done", current: "Now", waiting: "Waiting", failed: "Failed" };

/** Where one thing stands: a check, a turning ring, an empty ring or a mark. Each has a shape of its own, and a word. */
export function StateMark({ state, labels, className }: { state: RunState; labels?: RunLabels; className?: string }) {
  return (
    <span
      className={cn(
        "grid size-4 shrink-0 place-items-center text-[0.875rem]",
        state === "failed" && "text-(--btn-red)",
        state === "current" && "text-(--btn-live)",
        state === "waiting" && "text-(--btn-faint)",
        className,
      )}
    >
      {state === "done" ? (
        <CheckIcon size={14} weight="bold" className="text-(--btn-green)" />
      ) : state === "current" ? (
        <Spinner />
      ) : (
        <span
          aria-hidden
          className="grid size-3.5 place-items-center rounded-full border border-current font-mono text-[0.625rem] leading-none"
        >
          {state === "failed" && "!"}
        </span>
      )}
      <span className="sr-only">{labels?.[state] ?? words[state]}</span>
    </span>
  );
}
