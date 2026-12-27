"use client";

import { useState, type ComponentProps, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Button } from "../button";
import { edged, fact, useStill } from "./button-parts";
import { CloseIcon } from "./signs";
import { dress } from "./dress";

export type SelectionAction = {
  label: string;
  icon?: ReactNode;
  /** Runs when it is pressed. */
  onPress?: () => void;
  /** For something that removes. */
  danger?: boolean;
  disabled?: boolean;
};

export type SelectionBaseProps<Action extends SelectionAction = SelectionAction> = Omit<
  ComponentProps<"div">,
  "children"
> &
  Look & {
    /** How many are selected. It shows while there is at least one. */
    count?: number;
    /** What can be done with all of them. */
    actions?: readonly Action[];
    /** Runs when someone lets go of the selection. Escape inside of it does the same. */
    onClear?: () => void;
    /** Over the page at its foot, or where you put it. */
    placement?: "page" | "inline";
    /** Says how many are selected. */
    countLabel?: (count: number) => string;
    /** What the cross is called, for screen readers. */
    clearLabel?: string;
    /** What the bar is, for screen readers. */
    label?: string;
  };

/** A bar for what is selected. It comes with the first one, and goes with the last. */
export function SelectionBase<Action extends SelectionAction>({
  count = 0,
  actions,
  onClear,
  placement = "page",
  countLabel = (all) => `${all.toLocaleString("en-US")} selected`,
  clearLabel = "Clear the selection",
  label = "Selection",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  onKeyDown,
  beside,
  instead,
  press,
  ...props
}: SelectionBaseProps<Action> & {
  /** Stands after the count. */
  beside?: ReactNode;
  /** Takes the place of the actions. */
  instead?: ReactNode;
  /** Runs in place of the action. */
  press?: (action: Action) => void;
}) {
  const still = useStill(motion);
  const looks = { accent, theme, motion, corners };
  const on = count > 0;
  // It keeps its words while it leaves.
  const [last, setLast] = useState(count);
  if (on && last !== count) setLast(count);
  return (
    <div
      data-kazi=""
      className={cn(
        "pointer-events-none z-30 flex justify-center",
        placement === "page" ? "fixed inset-x-3 bottom-[max(1rem,env(safe-area-inset-bottom))]" : "w-full",
      )}
    >
      <div
        role="toolbar"
        aria-label={label}
        inert={!on}
        {...props}
        onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
          onKeyDown?.(event);
          if (event.key !== "Escape" || event.defaultPrevented) return;
          event.preventDefault();
          onClear?.();
        }}
        {...dress(
          { ...looks, className, style },
          "flex max-w-full flex-wrap items-center gap-1 rounded-[min(1.25rem,var(--btn-corner-out,1.25rem))] p-1.5 text-sm",
          edged,
          "[--fill:var(--btn-float)]",
          !still && "transition-[opacity,translate,visibility] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
          on ? "pointer-events-auto visible" : "invisible translate-y-3 opacity-0",
        )}
      >
        <span className={cn("ps-2 pe-1 whitespace-nowrap text-(--btn-tone)", fact)}>{countLabel(last)}</span>
        {beside}
        <span aria-hidden className="mx-1 h-5 w-px bg-(--btn-line)" />
        {instead ??
          actions?.map((action) => (
            <Button
              key={action.label}
              {...looks}
              size="small"
              variant="quiet"
              danger={action.danger}
              disabled={action.disabled}
              icon={action.icon}
              className={action.icon ? "max-sm:gap-0! max-sm:px-2!" : undefined}
              onClick={() => (press ? press(action) : action.onPress?.())}
            >
              <span className={action.icon ? "max-sm:sr-only" : undefined}>{action.label}</span>
            </Button>
          ))}
        {onClear && (
          <Button
            {...looks}
            size="small"
            variant="quiet"
            icon={<CloseIcon />}
            aria-label={clearLabel}
            className="ms-auto"
            onClick={onClear}
          />
        )}
      </div>
      <span role="status" className="sr-only">
        {on ? countLabel(count) : ""}
      </span>
    </div>
  );
}
