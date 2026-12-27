"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import type { ButtonSize } from "./parts/button-props";
import { dress } from "./parts/dress";

export type EmptyStateProps = Omit<ComponentProps<"div">, "title"> &
  Look & {
    /** What is not there, in a few words. */
    title?: ReactNode;
    /** Why, or what to do about it. */
    children?: ReactNode;
    /** A small picture above the title. */
    icon?: ReactNode;
    /** One thing to press, such as a Button. */
    action?: ReactNode;
    /** How large it is. */
    size?: ButtonSize;
    /** A dashed line around it, for a place where something goes, or nothing. */
    variant?: "plain" | "outline";
    /** The level of the title, for screen readers. */
    level?: 2 | 3 | 4 | 5 | 6;
  };

const sizes = {
  small: "gap-2 px-4 py-6 text-[0.8125rem]",
  medium: "gap-3 px-6 py-10 text-sm",
  large: "gap-4 px-8 py-16 text-base",
};

export function EmptyState({
  title = "Nothing here yet",
  children,
  icon,
  action,
  size = "medium",
  variant = "plain",
  level = 3,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: EmptyStateProps) {
  const Title = `h${level}` as const;
  return (
    <div
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "grid w-full min-w-0 place-content-center justify-items-center text-center",
        sizes[size],
        variant === "outline" && "rounded-[min(1rem,var(--btn-corner))] border border-dashed border-(--btn-faint)",
      )}
    >
      {icon && (
        <span
          aria-hidden
          className={cn(
            "grid place-items-center rounded-[min(0.75rem,var(--btn-corner))] border border-(--btn-line) bg-(--btn-panel) text-(--btn-muted) [&_svg]:size-1/2",
            size === "small" ? "size-8" : size === "large" ? "size-12" : "size-10",
          )}
        >
          {icon}
        </span>
      )}
      <div className="grid max-w-sm gap-1">
        <Title className="font-medium tracking-[-0.005em] text-balance">{title}</Title>
        {children && <div className="leading-normal text-pretty text-(--btn-muted)">{children}</div>}
      </div>
      {action && <div className="mt-1 flex flex-wrap justify-center gap-2">{action}</div>}
    </div>
  );
}
