"use client";

import type { ComponentProps, KeyboardEvent } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { fact, line } from "./parts/button-parts";
import type { ButtonSize } from "./parts/button-props";
import { dress } from "./parts/dress";
import { ChevronLeftIcon, ChevronRightIcon } from "./parts/signs";

export type BranchSwitcherProps = Omit<ComponentProps<"div">, "children" | "defaultValue"> &
  Look & {
    /** How many versions there are. With fewer than two it is not there. */
    count?: number;
    /** The one that shows, from 1, when you keep it yourself. */
    value?: number;
    /** The one that shows at the start. Left out, it is the newest. */
    defaultValue?: number;
    /** Runs when another one shows. */
    onValueChange?: (version: number) => void;
    /** What there is more than one of, for screen readers. */
    label?: string;
    /** What the buttons are called. */
    labels?: { before?: string; next?: string };
    /** How large it is. */
    size?: ButtonSize;
    /** Off, such as while a new version is written. */
    disabled?: boolean;
  };

const sizes = {
  small: "text-[0.75rem] [--side:1.5rem]",
  medium: "text-[0.8125rem] [--side:1.75rem]",
  large: "text-sm [--side:2rem]",
};

export function BranchSwitcher({
  count = 1,
  value,
  defaultValue = count,
  onValueChange,
  label = "Version",
  labels,
  size = "small",
  disabled = false,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: BranchSwitcherProps) {
  const [kept, setKept] = useKept(value, defaultValue, onValueChange);
  const now = Math.min(count, Math.max(1, kept));
  const go = (to: number) => to >= 1 && to <= count && to !== now && !disabled && setKept(to);
  const keys = (event: KeyboardEvent<HTMLElement>) => {
    const way = getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1;
    const to = { ArrowLeft: now - way, ArrowRight: now + way, Home: 1, End: count }[event.key];
    if (to === undefined || event.altKey || event.metaKey || event.ctrlKey) return;
    event.preventDefault();
    go(to);
  };
  const side = (name: string, to: number, Sign: typeof ChevronLeftIcon) => {
    const end = to < 1 || to > count;
    // At an end it stays in place, so that the keyboard does not lose it.
    return (
      <button
        type="button"
        aria-label={name}
        disabled={disabled}
        aria-disabled={end || undefined}
        onClick={() => go(to)}
        className={cn(
          "grid size-(--side) cursor-pointer place-items-center rounded-[min(0.4375rem,var(--btn-corner))] transition-colors duration-150 hover:bg-(--btn-soft) hover:text-(--btn-tone) disabled:cursor-default disabled:opacity-50 aria-disabled:cursor-default aria-disabled:bg-transparent aria-disabled:text-(--btn-faint)",
          line,
        )}
      >
        <Sign aria-hidden className="size-3.5 rtl:-scale-x-100" />
      </button>
    );
  };
  return (
    <div
      role="group"
      aria-label={label}
      hidden={count < 2}
      {...props}
      onKeyDown={(event) => {
        props.onKeyDown?.(event);
        keys(event);
      }}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "inline-flex w-fit items-center text-(--btn-muted) [&[hidden]]:hidden",
        sizes[size],
      )}
    >
      {side(labels?.before ?? "The version before", now - 1, ChevronLeftIcon)}
      <span role="status" className={cn("min-w-[4ch] text-center", fact)}>
        <span className="sr-only">
          {label} {now} of {count}
        </span>
        <span aria-hidden>
          {now} / {count}
        </span>
      </span>
      {side(labels?.next ?? "The next version", now + 1, ChevronRightIcon)}
    </div>
  );
}
