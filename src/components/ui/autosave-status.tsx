"use client";

import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Button } from "./button";
import { Spinner, Stack, useStill } from "./parts/button-parts";
import { dress } from "./parts/dress";
import { CheckIcon, WarningIcon } from "./parts/signs";
import { Timestamp } from "./timestamp";

export type SaveState = "saved" | "saving" | "unsaved" | "error";
export type AutosaveStatusProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** How it stands. */
    state?: SaveState;
    /** When it was saved last: a date, a text or milliseconds. */
    savedAt?: Date | string | number;
    /** Runs when someone wants to try again after it failed. */
    onRetry?: () => void;
    /** How large it is. */
    size?: "small" | "medium";
    /** The words it uses. */
    labels?: Partial<Record<SaveState | "retry", string>>;
  };

const words = {
  saved: "Saved",
  saving: "Saving",
  unsaved: "Not saved yet",
  error: "Could not save",
  retry: "Try again",
};
const order: readonly SaveState[] = ["unsaved", "saving", "saved", "error"];

/** Whether what someone wrote is kept, in a few quiet words. */
export function AutosaveStatus({
  state = "saved",
  savedAt,
  onRetry,
  size = "medium",
  labels,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: AutosaveStatusProps) {
  const say = { ...words, ...labels };
  const still = useStill(motion);
  const looks = { accent, theme, motion, corners };
  const marks = [
    <span key="unsaved" className="size-1.5 rounded-full bg-current" />,
    <Spinner key="saving" />,
    <CheckIcon key="saved" size="1em" />,
    <WarningIcon key="error" size="1em" />,
  ];
  return (
    <div
      {...props}
      {...dress(
        { ...looks, className, style },
        "inline-flex min-h-8 max-w-full items-center gap-2 text-(--btn-muted)",
        size === "small" ? "text-[0.8125rem]" : "text-sm",
      )}
    >
      <span
        aria-hidden
        className={cn("grid size-4 shrink-0 place-items-center", state === "error" && "text-(--btn-red)")}
      >
        <Stack at={order.indexOf(state)} still={still} items={marks} />
      </span>
      {/* Saving is over in a moment, so only how it ended is read out. */}
      <span
        role="status"
        aria-live={state === "error" ? "assertive" : "polite"}
        aria-busy={state === "saving"}
        className={cn(state === "error" && "text-(--btn-red)")}
      >
        {say[state]}
      </span>
      {state === "saved" && savedAt !== undefined && <Timestamp {...looks} value={savedAt} live />}
      {state === "error" && onRetry && (
        <Button {...looks} size="small" variant="quiet" onClick={onRetry}>
          {say.retry}
        </Button>
      )}
    </div>
  );
}
