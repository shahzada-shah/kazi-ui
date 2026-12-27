"use client";

import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { useFrame, useStill } from "./parts/button-parts";
import type { ButtonSize } from "./parts/button-props";

export type CloseButtonProps = Omit<ComponentProps<"button">, "children"> &
  Look & {
    /** What is behind the cross. Glass is for a photo or a video, and looks the same in light and dark. */
    variant?: "soft" | "outline" | "quiet" | "solid" | "glass";
    /** 24, 32 or 40 pixels. On a phone it takes a press a little outside its edge too. */
    size?: ButtonSize;
    /** What it closes, for screen readers. */
    label?: string;
    /** The cross makes a quarter turn under the pointer. */
    turn?: boolean;
    /** Runs when it is pressed. */
    onClose?: () => void;
  };

export function CloseButton({
  variant = "soft",
  size = "medium",
  label = "Close",
  turn = true,
  onClose,
  onClick,
  type = "button",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: CloseButtonProps) {
  const still = useStill(motion);
  const glass = variant === "glass";
  const { frame } = useFrame({
    variant: glass ? "quiet" : variant,
    size,
    only: true,
    accent,
    theme,
    motion,
    corners,
    className: cn(closeShape(size), glass && glassy, className),
    style,
  });
  return (
    <button
      {...props}
      {...frame}
      type={type}
      aria-label={label}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) onClose?.();
      }}
    >
      <Cross turns={turn && !still} />
    </button>
  );
}

const glassy = "bg-black/45 text-white backdrop-blur-md hover:bg-black/60 hover:text-white focus-visible:outline-white";

const closeShape = (size: ButtonSize) =>
  cn(
    "group/close size-(--btn) p-0 text-[0.8125rem] before:absolute before:-inset-1 pointer-coarse:before:-inset-2.5 [&_svg]:size-[calc(var(--btn)*0.44)]",
    { small: "[--btn:1.5rem]", medium: "[--btn:2rem]", large: "[--btn:2.5rem]" }[size],
  );

const Cross = ({ turns }: { turns: boolean }) => (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    aria-hidden
    className={cn(
      turns && "transition-[rotate] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/close:rotate-90",
    )}
  >
    <path d="m3.5 3.5 9 9M12.5 3.5l-9 9" />
  </svg>
);
