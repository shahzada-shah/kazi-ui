"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { useStill } from "./parts/button-parts";
import type { ButtonSize } from "./parts/button-props";
import { dress } from "./parts/dress";

export type EquipmentState = "running" | "starting" | "stopped" | "held" | "fault" | "service" | "unknown";

export type EquipmentStatusProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** What it is doing. */
    state?: EquipmentState;
    /** What it is, such as `Pump 2`. */
    label?: string;
    /** A quieter line under it, such as why it stopped. */
    detail?: ReactNode;
    /** What the states are called. */
    words?: Partial<Record<EquipmentState, string>>;
    /** Only the mark is drawn. A screen reader still hears the words. */
    markOnly?: boolean;
    /** How large it is. */
    size?: ButtonSize;
  };

const said: Record<EquipmentState, string> = {
  running: "Running",
  starting: "Starting",
  stopped: "Stopped",
  held: "On hold",
  fault: "Fault",
  service: "In service",
  unknown: "No data",
};

// Each one can be told from the others in black and white.
const marks: Record<EquipmentState, ReactNode> = {
  running: <circle cx="8" cy="8" r="6.25" fill="currentColor" />,
  starting: (
    <>
      <circle cx="8" cy="8" r="6.25" />
      <path d="M8 1.75A6.25 6.25 0 0 1 8 14.25Z" fill="currentColor" stroke="none" />
    </>
  ),
  stopped: <circle cx="8" cy="8" r="6.25" />,
  held: (
    <>
      <circle cx="8" cy="8" r="6.25" />
      <path d="M6.25 5.75V10.25M9.75 5.75V10.25" />
    </>
  ),
  fault: (
    <>
      <path d="M8 1.5L15 14.25H1Z" fill="currentColor" />
      <path d="M8 6V9.5M8 11.75V11.8" stroke="var(--btn-panel)" />
    </>
  ),
  service: (
    <>
      <rect x="1.75" y="1.75" width="12.5" height="12.5" rx="1" />
      <path d="M5 11L11 5" />
    </>
  ),
  unknown: <circle cx="8" cy="8" r="6.25" strokeDasharray="2 2.35" />,
};
const states = Object.keys(marks) as EquipmentState[];
const paces = {
  small: "text-[0.8125rem] [--mark:0.875rem]",
  medium: "text-sm [--mark:1rem]",
  large: "text-base [--mark:1.25rem]",
};

export function EquipmentStatus({
  state = "unknown",
  label = "Equipment",
  detail,
  words,
  markOnly = false,
  size = "medium",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: EquipmentStatusProps) {
  const still = useStill(motion);
  const word = { ...said, ...words }[state];
  return (
    <div
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "inline-flex max-w-full min-w-0 items-start gap-2.5 text-start",
        paces[size],
      )}
    >
      <span aria-hidden className="relative mt-[0.15em] size-(--mark) shrink-0">
        {states.map((each) => (
          <svg
            key={each}
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
            className={cn(
              "absolute inset-0 size-full",
              !still && "transition-opacity duration-200",
              each !== state && "opacity-0",
              each === "fault"
                ? "text-(--btn-red)"
                : each === "running"
                  ? "text-(--btn-green)"
                  : each === "unknown"
                    ? "text-(--btn-muted)"
                    : "text-(--btn-tone)",
            )}
          >
            {marks[each]}
          </svg>
        ))}
      </span>
      <span className={cn("min-w-0", markOnly && "sr-only")}>
        <span className="flex flex-wrap items-baseline gap-x-2">
          <span className="font-medium">{label}</span>
          <span role="status" className={state === "fault" ? "text-(--btn-red)" : "text-(--btn-muted)"}>
            {word}
          </span>
        </span>
        {detail && <span className="block text-[0.9em] text-pretty text-(--btn-muted)">{detail}</span>}
      </span>
    </div>
  );
}
