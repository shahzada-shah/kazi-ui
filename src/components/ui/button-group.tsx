"use client";

import { cn } from "@/lib/cn";
import { look } from "@/lib/look";
import type { ButtonGroupBaseProps } from "./parts/button-props";
import { buttonColors, groupCorners, groupShape, InGroup } from "./parts/button-parts";

export type ButtonGroupProps = ButtonGroupBaseProps;

export function ButtonGroup({
  label,
  variant = "soft",
  size = "medium",
  vertical = false,
  disabled = false,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  children,
  ...props
}: ButtonGroupProps) {
  const { style: accented, ...attributes } = look({ accent, theme, motion, corners });
  return (
    <div
      role="group"
      aria-label={label}
      {...attributes}
      className={cn(groupShape({ variant, size, vertical }), motion && "moves", className)}
      style={{
        ...buttonColors(Boolean(theme), Boolean(accent)),
        ...groupCorners(vertical, variant === "solid"),
        ...accented,
        ...style,
      }}
      {...props}
    >
      <InGroup.Provider value={{ variant, size, vertical, disabled }}>{children}</InGroup.Provider>
    </div>
  );
}
