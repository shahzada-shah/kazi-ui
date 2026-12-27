"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { edged, Spinner } from "./parts/button-parts";
import type { ButtonSize } from "./parts/button-props";
import { CheckIcon } from "./parts/signs";
import { dress } from "./parts/dress";

export type ChatBubbleProps = ComponentProps<"div"> &
  Look & {
    /** Whether it came in, or was written here. */
    side?: "received" | "sent";
    /** What it says. */
    children?: ReactNode;
    /** Who wrote it. */
    name?: string;
    /** When, as people read it. */
    time?: string;
    /** The same for machines. */
    dateTime?: string;
    /** A picture of them, such as an Avatar. */
    avatar?: ReactNode;
    /** How far a sent one has come. */
    state?: "sending" | "sent" | "read" | "failed";
    /** Says that, for another language. */
    stateLabel?: string;
    /** A panel with a line around it, or a quiet fill. A sent one is ink. */
    variant?: "outline" | "soft";
    /** The next one is from the same person, so the corner between them is small. */
    joined?: boolean;
    /** How large it is. */
    size?: ButtonSize;
  };

const sizes = {
  small: "text-[0.8125rem] [--x:0.75rem] [--y:0.4375rem]",
  medium: "text-sm [--x:0.875rem] [--y:0.5625rem]",
  large: "text-[0.9375rem] [--x:1rem] [--y:0.6875rem]",
};
const states = { sending: "Sending", sent: "Sent", read: "Read", failed: "Not sent" };

export function ChatBubble({
  side = "received",
  children,
  name,
  time,
  dateTime,
  avatar,
  state,
  stateLabel,
  variant = "outline",
  joined = false,
  size = "medium",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: ChatBubbleProps) {
  const sent = side === "sent";
  return (
    <div
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "flex w-full min-w-0 items-end gap-2 text-start",
        sizes[size],
        sent && "flex-row-reverse",
      )}
    >
      {avatar && <span className="shrink-0">{avatar}</span>}
      <div className={cn("flex max-w-[min(80%,34rem)] min-w-0 flex-col gap-1", sent ? "items-end" : "items-start")}>
        {name && (
          <span className={cn("px-1 text-[0.75rem] font-medium text-(--btn-muted)", sent && "sr-only")}>{name}</span>
        )}
        <div
          className={cn(
            "min-w-0 max-w-full rounded-[min(1rem,var(--btn-corner))] px-(--x) py-(--y) leading-normal text-pretty wrap-anywhere",
            sent
              ? "bg-(--btn-solid) text-(--btn-on)"
              : variant === "outline"
                ? cn(edged, "[--fill:var(--btn-panel)]")
                : "border border-transparent bg-(--btn-soft)",
            !joined &&
              (sent ? "rounded-ee-[min(0.25rem,var(--btn-corner))]" : "rounded-es-[min(0.25rem,var(--btn-corner))]"),
            state === "failed" && "opacity-60",
          )}
        >
          {children}
        </div>
        {(time || state) && (
          <span className="flex items-center gap-1.5 px-1 text-[0.75rem] leading-4 text-(--btn-muted)">
            {time && (
              <time dateTime={dateTime} className="font-mono text-[0.92em] tracking-tight tabular-nums">
                {time}
              </time>
            )}
            {state && (
              <span
                role="status"
                className={cn("inline-flex items-center gap-1", state === "failed" && "text-(--btn-red)")}
              >
                {state === "sending" ? (
                  <Spinner />
                ) : state === "failed" ? (
                  <span
                    aria-hidden
                    className="grid size-3.5 place-items-center rounded-full border border-current font-mono text-[0.625rem] leading-none"
                  >
                    !
                  </span>
                ) : (
                  <span
                    aria-hidden
                    className={cn("flex", state === "read" && "text-(--btn-tone) [&>*+*]:-ms-[0.55em]")}
                  >
                    <CheckIcon size="1.1em" />
                    {state === "read" && <CheckIcon size="1.1em" />}
                  </span>
                )}
                {stateLabel ?? states[state]}
              </span>
            )}
          </span>
        )}
      </div>
    </div>
  );
}
