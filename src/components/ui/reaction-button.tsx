"use client";

import { useRef, useState, type ComponentProps, type MouseEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Count, useFrame, useStill } from "./parts/button-parts";
import type { ButtonSize } from "./parts/button-props";

export type ReactionButtonProps = Omit<ComponentProps<"button">, "children"> &
  Look & {
    /** The emoji, or any icon. */
    emoji?: ReactNode;
    /** What it means, for screen readers. They read an emoji in their own words. */
    label?: string;
    /** How many there are. It goes up and down by one with this person, unless you keep the state yourself. Nothing is shown for none. */
    count?: number;
    /** Whether this person has reacted. */
    pressed?: boolean;
    /** Whether they have at the start, when you do not keep the state yourself. */
    defaultPressed?: boolean;
    /** Runs on every change. */
    onPressedChange?: (pressed: boolean) => void;
    /** When the emoji has its colors. Until then it is gray, so a page full of them stays calm. */
    color?: "always" | "pressed" | "never";
    /** What the emoji does when it is pressed. */
    pop?: "hop" | "tilt" | "none";
    /** How large it is. */
    size?: ButtonSize;
    /** How the number is written, by language. */
    locale?: string;
  };

const moves: Record<"hop" | "tilt", Keyframe[]> = {
  hop: [
    { translate: "0 0", scale: "1" },
    { translate: "0 8%", scale: "1.12 0.86", offset: 0.2 },
    { translate: "0 -34%", scale: "0.96 1.08", offset: 0.5 },
    { translate: "0 4%", scale: "1.06 0.94", offset: 0.78 },
    { translate: "0 0", scale: "1" },
  ],
  tilt: [
    { rotate: "0deg", scale: "1" },
    { rotate: "-16deg", scale: "1.18", offset: 0.3 },
    { rotate: "10deg", scale: "1.1", offset: 0.62 },
    { rotate: "0deg", scale: "1" },
  ],
};

export function ReactionButton({
  emoji = "👍",
  label,
  count,
  pressed,
  defaultPressed = false,
  onPressedChange,
  color = "pressed",
  pop = "hop",
  size = "medium",
  locale = "en-US",
  type = "button",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  onClick,
  ...props
}: ReactionButtonProps) {
  const [kept, setKept] = useState(defaultPressed);
  const on = pressed ?? kept;
  const still = useStill(motion);
  const face = useRef<HTMLSpanElement>(null);
  const others = (count ?? 0) - Number(defaultPressed);
  const total = pressed === undefined ? others + Number(kept) : (count ?? 0);
  const counted = count !== undefined && total > 0;
  const { frame } = useFrame({
    variant: "soft",
    size,
    accent,
    theme,
    motion,
    corners,
    className: cn(shape[size], on && "border-(--btn-muted) bg-(--btn-on-soft) hover:bg-(--btn-on-soft)", className),
    style,
  });

  return (
    <button
      {...props}
      {...frame}
      type={type}
      aria-pressed={on}
      aria-label={label && (counted ? `${label}, ${total}` : label)}
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        if (!on && !still && pop !== "none") face.current?.animate(moves[pop], { duration: 460, easing: "ease-out" });
        setKept(!on);
        onPressedChange?.(!on);
      }}
    >
      <span
        ref={face}
        data-face=""
        className={cn(
          "inline-grid h-[1em] place-items-center text-[1.2em] leading-none",
          !still && "transition-[filter,opacity] duration-300",
          (color === "never" || (color === "pressed" && !on)) && "opacity-80 grayscale",
        )}
      >
        {emoji}
      </span>
      {counted && (
        <Count
          value={total}
          still={still}
          locale={locale}
          room={pressed === undefined && others > 0 ? [others, others + 1] : []}
        />
      )}
    </button>
  );
}

/** Smaller than other buttons, since a few of them sit in a row. */
const shape: Record<ButtonSize, string> = {
  small: "min-w-(--btn) gap-1 border border-transparent px-2 text-xs [--btn:1.625rem]",
  medium: "min-w-(--btn) gap-1.5 border border-transparent px-2.5 text-[0.8125rem] [--btn:2rem]",
  large: "min-w-(--btn) gap-1.5 border border-transparent px-3 text-[0.9375rem] [--btn:2.375rem]",
};
