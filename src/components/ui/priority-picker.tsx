"use client";

import type { ComponentProps } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { rove } from "@/lib/rove";
import { lineInside, sizes, useStill } from "./parts/button-parts";
import type { ButtonSize } from "./parts/button-props";
import { dress } from "./parts/dress";

export type Priority = "none" | "low" | "medium" | "high" | "urgent";

export type PriorityPickerProps = Omit<ComponentProps<"div">, "children" | "defaultValue"> &
  Look & {
    /** What it sets, for screen readers. */
    label?: string;
    /** The one that is chosen, when you keep it yourself. */
    value?: Priority;
    /** The one that is chosen at the start. */
    defaultValue?: Priority;
    /** Runs with the one someone chose. */
    onValueChange?: (value: Priority) => void;
    /** Shows the one that is set, and cannot be changed. For a row in a list. */
    readOnly?: boolean;
    /** Leaves out the word beside it. */
    hideWord?: boolean;
    /** How large it is. */
    size?: ButtonSize;
    /** What the priorities are called. */
    words?: Partial<Record<Priority, string>>;
    /** The name of the value in a form. */
    name?: string;
    /** Dims it and takes no input. */
    disabled?: boolean;
  };

const order: Priority[] = ["none", "low", "medium", "high", "urgent"];
const said: Record<Priority, string> = { none: "None", low: "Low", medium: "Medium", high: "High", urgent: "Urgent" };

/** Three bars that fill up. Urgent is a full square with a mark, and none is a line. */
const Bars = ({ of }: { of: Priority }) => {
  const level = order.indexOf(of);
  return (
    <svg aria-hidden viewBox="0 0 16 16" className="size-[1.15em] shrink-0" fill="currentColor">
      {of === "urgent" ? (
        <path
          fillRule="evenodd"
          d="M3.5 1h9A2.5 2.5 0 0 1 15 3.5v9a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 1 12.5v-9A2.5 2.5 0 0 1 3.5 1ZM7 4v5h2V4H7ZM7 10.5v2h2v-2H7Z"
        />
      ) : of === "none" ? (
        <path d="M2 7.25h3v1.5H2ZM6.5 7.25h3v1.5h-3ZM11 7.25h3v1.5h-3Z" />
      ) : (
        [0, 1, 2].map((bar) => (
          <rect
            key={bar}
            x={1.5 + bar * 5}
            y={9 - bar * 3.5}
            width="3"
            height={5 + bar * 3.5}
            rx="0.75"
            opacity={bar < level ? 1 : 0.28}
          />
        ))
      )}
    </svg>
  );
};

export function PriorityPicker({
  label = "Priority",
  value,
  defaultValue = "none",
  onValueChange,
  readOnly = false,
  hideWord = false,
  size = "medium",
  words,
  name,
  disabled = false,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: PriorityPickerProps) {
  const [now, setNow] = useKept(value, defaultValue, onValueChange);
  const still = useStill(motion);
  const names = { ...said, ...words };
  const word = !hideWord && (
    <span className="grid">
      {/* As wide as the longest, so nothing beside it moves. */}
      {order.map((each) => (
        <span key={each} aria-hidden className={cn("col-start-1 row-start-1", each !== now && "invisible")}>
          {names[each]}
        </span>
      ))}
    </span>
  );
  const shape = dress(
    { accent, theme, motion, corners, className, style },
    "inline-flex items-center gap-2.5",
    sizes[size],
  );
  if (readOnly)
    return (
      <div role="img" aria-label={`${label}: ${names[now]}`} {...props} {...shape}>
        <Bars of={now} />
        {word}
      </div>
    );
  return (
    <div {...props} {...shape} className={cn(shape.className, disabled && "opacity-50")}>
      <div
        role="radiogroup"
        aria-label={label}
        aria-disabled={disabled || undefined}
        onKeyDown={(event) => {
          const next = rove(event);
          if (next) setNow(next as Priority);
        }}
        className="flex rounded-[min(0.75rem,var(--btn-corner))] bg-(--btn-soft) p-[3px]"
      >
        {order.map((each) => {
          const on = each === now;
          return (
            <button
              key={each}
              type="button"
              role="radio"
              data-item={each}
              aria-checked={on}
              aria-label={names[each]}
              title={names[each]}
              disabled={disabled}
              tabIndex={on ? 0 : -1}
              onClick={() => setNow(each)}
              className={cn(
                "grid size-[calc(var(--btn)-6px)] cursor-default place-items-center rounded-[min(0.5625rem,var(--btn-corner))]",
                !still && "transition-colors duration-150",
                on ? "bg-(--btn-solid) text-(--btn-on)" : "text-(--btn-muted) hover:text-(--btn-tone)",
                lineInside,
              )}
            >
              <Bars of={each} />
            </button>
          );
        })}
      </div>
      {word}
      {name && !disabled && <input type="hidden" name={name} value={now} />}
    </div>
  );
}
