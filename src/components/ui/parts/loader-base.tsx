"use client";

import { useEffect, useRef, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { useStill } from "./button-parts";
import type { ButtonSize } from "./button-props";
import { dress } from "./dress";

export type LoaderBaseProps = Omit<ComponentProps<"span">, "children"> &
  Look & {
    /** Three dots, a short bar, or nine small dots in a square. */
    variant?: "dots" | "bar" | "grid";
    /** How large it is. */
    size?: ButtonSize;
    /** What a screen reader says, when no words show beside it. */
    label?: string;
    /** Words beside it, such as what is loading. */
    children?: ReactNode;
  };

const sizes = {
  small: "text-[0.8125rem] [--dot:0.25rem]",
  medium: "text-sm [--dot:0.3125rem]",
  large: "text-base [--dot:0.4375rem]",
};
export const cells = { dots: 3, bar: 1, grid: 9 };

export function LoaderBase({
  variant = "dots",
  size = "medium",
  label = "Loading",
  children,
  value,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: LoaderBaseProps & {
  /** How far it is, from 0 to 1. Without it, it only says that something is going on. */
  value?: number;
}) {
  const still = useStill(motion);
  const marks = useRef<HTMLSpanElement>(null);
  const known = value !== undefined;
  const all = cells[variant];
  useEffect(() => {
    if (still || known) return;
    const parts = [...(marks.current?.children ?? [])];
    const runs = parts.map((part, index) =>
      variant === "bar"
        ? part.animate?.(
            { translate: ["-100% 0", "250% 0"] },
            { duration: 1400, iterations: Infinity, easing: "cubic-bezier(0.65, 0, 0.35, 1)" },
          )
        : // In a square it goes from one corner to the other.
          part.animate?.(
            { opacity: [0.25, 1, 0.25, 0.25] },
            {
              duration: 1200,
              delay: (variant === "grid" ? (index % 3) + Math.floor(index / 3) : index) * 130,
              iterations: Infinity,
              easing: "ease-in-out",
            },
          ),
    );
    return () => runs.forEach((run) => run?.cancel());
  }, [variant, still, known]);
  const filled = (index: number) => !known || Math.round(value * all) > index;
  const dot = "size-(--dot) rounded-full bg-current";
  return (
    <span
      {...(known
        ? {
            role: "progressbar",
            "aria-valuemin": 0,
            "aria-valuemax": 100,
            "aria-valuenow": Math.round(value * 100),
            "aria-label": typeof children === "string" ? children : label,
          }
        : { role: "status" })}
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "inline-flex items-center gap-2.5 align-middle",
        sizes[size],
      )}
    >
      {variant === "bar" ? (
        <span
          ref={marks}
          aria-hidden
          className="relative block h-[calc(var(--dot)*0.75)] w-[calc(var(--dot)*14)] overflow-hidden rounded-full bg-(--btn-line)"
        >
          <span
            className={cn(
              "absolute inset-y-0 start-0 rounded-full bg-(--btn-tone)",
              known && !still && "transition-[width] duration-300 ease-out",
            )}
            style={{ width: known ? `${value * 100}%` : "40%", ...(!known && still && { insetInlineStart: "30%" }) }}
          />
        </span>
      ) : (
        <span
          ref={marks}
          aria-hidden
          className={cn(
            "text-(--btn-tone)",
            variant === "grid" ? "grid grid-cols-3 gap-[calc(var(--dot)*0.6)]" : "flex gap-[calc(var(--dot)*0.8)]",
          )}
        >
          {Array.from({ length: all }, (_, index) => (
            <span
              key={index}
              className={cn(
                dot,
                (!filled(index) || (!known && !still)) && "opacity-25",
                known && !still && "transition-opacity duration-300",
              )}
            />
          ))}
        </span>
      )}
      {children ? <span className="text-(--btn-muted)">{children}</span> : <span className="sr-only">{label}</span>}
    </span>
  );
}
