"use client";

import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { dress, panel } from "./parts/dress";

export type FieldsetProps = ComponentProps<"fieldset"> &
  Look & {
    /** What the fields have in common. */
    legend?: ReactNode;
    /** A quieter line under it. */
    description?: ReactNode;
    /** What is wrong with them together. It is read out. */
    error?: ReactNode;
    /** The room between the fields. */
    gap?: "small" | "medium" | "large";
    /** Puts them in two columns where there is room. */
    columns?: 1 | 2;
    /** On the page, or in a panel. */
    variant?: "plain" | "card";
    /** The fields. */
    children?: ReactNode;
  };

const gaps = { small: "gap-3", medium: "gap-4", large: "gap-6" };

export function Fieldset({
  legend,
  description,
  error,
  gap = "medium",
  columns = 1,
  variant = "plain",
  disabled,
  children,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: FieldsetProps) {
  const id = useId();
  return (
    <fieldset
      aria-describedby={[description && `${id}-about`, error && `${id}-error`].filter(Boolean).join(" ") || undefined}
      {...props}
      disabled={disabled}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "m-0 w-full min-w-0 border-0 p-0 text-start text-sm",
        variant === "card" && cn(panel, "p-4"),
      )}
    >
      {/* A legend in a panel would sit on its border, so it floats into the panel. */}
      {legend && (
        <legend className="float-start w-full p-0 text-[0.9375rem] leading-snug font-semibold tracking-[-0.01em]">
          {legend}
        </legend>
      )}
      <div className={cn("clear-both", legend || description ? "pt-1" : undefined)}>
        {description && (
          <p id={`${id}-about`} className="text-[0.8125rem] leading-snug text-pretty text-(--btn-muted)">
            {description}
          </p>
        )}
        <div className={cn("@container", (legend || description) && "pt-4")}>
          <div
            className={cn(
              "grid items-start",
              gaps[gap],
              columns === 2 && "@sm:grid-cols-2",
              disabled && "opacity-50 [&_:disabled]:opacity-100",
            )}
          >
            {children}
          </div>
        </div>
        <p
          id={`${id}-error`}
          aria-live="polite"
          className={cn("text-[0.8125rem] leading-snug text-(--btn-red)", Boolean(error) && "pt-3")}
        >
          {error}
        </p>
      </div>
    </fieldset>
  );
}
