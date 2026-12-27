"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";
import { useReflow } from "@/hooks/use-reflow";
import { rove } from "@/lib/rove";
import { Button } from "./button";
import { useStill } from "./parts/button-parts";
import type { ToggleGroupBaseProps, ToggleItem, ToggleMode, ToggleValue } from "./parts/toggle-props";
import { readItems, usePicked } from "./parts/toggle-group-base";
import { CheckIcon } from "./parts/signs";
import { dress } from "./parts/dress";
import { join } from "./parts/field-parts";
import { ToggleButton } from "./toggle-button";

export type FilterChip = ToggleItem;

export type FilterChipsProps<Mode extends ToggleMode = "multiple"> = Omit<
  ToggleGroupBaseProps<Mode>,
  "iconOnly" | "clearable" | "vertical" | "stretch"
> & {
  /** Adds a button that lets go of all of them. It says this. */
  clearLabel?: string;
};

/** Toggle buttons on as many lines as they need. A picked one has a check. */
export function FilterChips<Mode extends ToggleMode = "multiple">({
  label = "Filters",
  items,
  mode,
  value,
  defaultValue,
  onValueChange,
  max,
  variant = "outline",
  fill = "soft",
  size = "small",
  name,
  disabled = false,
  clearLabel,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ref,
  ...props
}: FilterChipsProps<Mode>) {
  const kind = (mode ?? "multiple") as Mode;
  const { several, picked, full, pick } = usePicked<Mode>({
    mode: kind,
    value,
    defaultValue,
    onValueChange: onValueChange as (value: ToggleValue<Mode>) => void,
    max,
  });
  const list = readItems(items);
  const still = useStill(motion);
  const row = useRef<HTMLDivElement>(null);
  useReflow(row, !still, { ghosts: true });
  const [reached, setReached] = useState<string | null>(null);
  const isOff = (item: (typeof list)[number]) =>
    disabled || Boolean(item.disabled) || (full && !picked.includes(item.value));
  const usable = list.filter((item) => !isOff(item)).map((item) => item.value);
  const stop = [reached, picked[0], usable[0]].find((each) => each && usable.includes(each));
  return (
    <div
      {...props}
      ref={join(row, ref)}
      role="group"
      aria-label={label}
      onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
        props.onKeyDown?.(event);
        const next = rove(event);
        if (next) setReached(next);
      }}
      {...dress({ accent, theme, motion, corners, className, style }, "relative flex flex-wrap items-center gap-2")}
    >
      {list.map((item) => {
        const on = picked.includes(item.value);
        return (
          <ToggleButton
            key={item.value}
            data-item={item.value}
            data-flow={item.value}
            tabIndex={item.value === stop ? 0 : -1}
            size={size}
            variant={variant}
            fill={fill}
            pressed={on}
            disabled={isOff(item)}
            label={item.label}
            onFocus={() => setReached(item.value)}
            onPressedChange={() =>
              pick(on ? picked.filter((each) => each !== item.value) : several ? [...picked, item.value] : [item.value])
            }
            icon={
              // The check takes the place of the icon, or makes room for itself.
              <span
                aria-hidden
                className={cn(
                  "grid overflow-hidden",
                  !still && "transition-[width,margin] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  on || item.icon ? "w-[1.15em]" : "-me-[0.5em] w-0",
                )}
              >
                {item.icon && (
                  <span className={cn("col-start-1 row-start-1 transition-opacity duration-150", on && "opacity-0")}>
                    {item.icon}
                  </span>
                )}
                <CheckIcon
                  weight="bold"
                  className={cn(
                    "col-start-1 row-start-1 transition-[opacity,scale] duration-150",
                    !on && "scale-50 opacity-0",
                  )}
                />
              </span>
            }
          />
        );
      })}
      {clearLabel && picked.length > 0 && (
        <Button size={size} variant="quiet" disabled={disabled} onClick={() => pick([])}>
          {clearLabel}
        </Button>
      )}
      {name && picked.map((each) => <input key={each} type="hidden" name={name} value={each} />)}
    </div>
  );
}
