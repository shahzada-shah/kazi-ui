"use client";

import { useState, type MouseEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Count, readTurn, Sayings, TurnIcon, useFrame, useStill } from "./parts/button-parts";
import type { ButtonBaseProps } from "./parts/button-props";

export type ToggleButtonProps = Omit<ButtonBaseProps, "disabled" | "children" | "value"> & {
  /** What it says. Without it, it is a round button: give it an `aria-label`. */
  label?: string;
  /** What it says while it is on, such as Following. It keeps room for both. */
  labelOn?: string;
  /** Shown before the text. */
  icon?: ReactNode;
  /** The icon while it is on, such as a filled heart. */
  iconOn?: ReactNode;
  /** A number after the text. It goes up and down by one with this person, unless you keep the state yourself. */
  count?: number;
  /** Whether it is on. Mixed is for a selection where only some of it is. */
  pressed?: boolean | "mixed";
  /** Whether it is on at the start, when you do not keep the state yourself. */
  defaultPressed?: boolean;
  /** Runs on every change. */
  onPressedChange?: (pressed: boolean) => void;
  /** How it stands out while it is on. */
  fill?: "soft" | "solid";
  /** How the second icon comes in: it fills the first from its middle, or pops. */
  iconMotion?: "fill" | "pop" | "none";
  /** How fast it does, by name or in milliseconds up to 800. */
  iconSpeed?: "slow" | "normal" | "fast" | number;
  /** Dims it and takes no input. */
  disabled?: boolean;
};

export function ToggleButton({
  label,
  labelOn,
  icon,
  iconOn,
  count,
  pressed,
  defaultPressed = false,
  onPressedChange,
  fill = "soft",
  iconMotion = "fill",
  iconSpeed = "normal",
  variant = "soft",
  size = "medium",
  disabled = false,
  type = "button",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  onClick,
  ...props
}: ToggleButtonProps) {
  const [kept, setKept] = useState(defaultPressed);
  const state = pressed ?? kept;
  const on = state === true;
  const still = useStill(motion);
  const only = label === undefined && count === undefined;
  const { group, frame } = useFrame({
    variant,
    size,
    only,
    accent,
    theme,
    motion,
    corners,
    className: cn(isOn(fill), className),
    style,
  });
  const total =
    count === undefined ? undefined : pressed === undefined ? count + Number(kept) - Number(defaultPressed) : count;

  const sign =
    icon &&
    (iconOn ? <TurnIcon on={on} off={icon} over={iconOn} turn={readTurn(iconMotion, iconSpeed, still)} /> : icon);

  return (
    <button
      {...props}
      {...frame}
      type={type}
      disabled={disabled || group?.disabled}
      // Words that change say the state themselves. Saying it twice would turn "Following" into "Following, on".
      aria-pressed={labelOn ? undefined : state}
      data-on={on || undefined}
      data-mixed={state === "mixed" || undefined}
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        setKept(!on);
        onPressedChange?.(!on);
      }}
    >
      {label !== undefined && labelOn ? (
        <Sayings lead={sign} at={on ? 1 : 0} still={still} items={[label, labelOn]} />
      ) : (
        <>
          {sign}
          {label}
        </>
      )}
      {/* Keeps the words apart when they are read out. */}
      {total !== undefined && " "}
      {total !== undefined && (
        <span className="text-[0.92em] font-normal opacity-65">
          <Count
            value={total}
            still={still}
            room={pressed === undefined ? [count! - Number(defaultPressed), count! + 1 - Number(defaultPressed)] : []}
          />
        </span>
      )}
    </button>
  );
}

/** What on looks like: a firmer surface, or the main color. A mixed one gets a line under it. */
export const isOn = (fill: "soft" | "solid") =>
  cn(
    fill === "solid"
      ? "data-on:border-transparent data-on:bg-(--btn-solid) data-on:text-(--btn-on) data-on:hover:bg-[color-mix(in_srgb,var(--btn-solid)_86%,transparent)]"
      : "data-on:border-(--btn-faint) data-on:bg-(--btn-on-soft) data-on:text-(--btn-tone) data-on:hover:bg-(--btn-on-soft)",
    "data-mixed:after:inset-x-1/4 data-mixed:after:top-auto data-mixed:after:bottom-1 data-mixed:after:h-0.5 data-mixed:after:rounded-full data-mixed:after:bg-current data-mixed:after:opacity-60",
  );
