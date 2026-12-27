"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { edged } from "./parts/button-parts";
import { dress } from "./parts/dress";

export type FrameProps = Omit<ComponentProps<"div">, "title"> &
  Look & {
    /** What is in it, on the frame above. */
    title?: ReactNode;
    /** Quiet words after the title, such as a count. */
    detail?: ReactNode;
    /** Across from the title, such as a Button. */
    aside?: ReactNode;
    /** A bar of your own in place of the title. */
    header?: ReactNode;
    /** On the frame below, such as a Pagination or a line about when. */
    footer?: ReactNode;
    /** What it frames: a Table, a List Group, a Card, or several with a gap between. */
    children?: ReactNode;
    /** How wide the frame is around what is in it. */
    size?: "small" | "medium" | "large";
    /** The level of the title as a heading, so it fits in the outline of the page. */
    level?: 2 | 3 | 4 | 5 | 6;
  };

/* What is inside is less round than the frame by its width, so the corners run along. */
const rooms = {
  small: "[--rim:0.25rem] text-[0.8125rem]",
  medium: "[--rim:0.375rem] text-sm",
  large: "[--rim:0.625rem] text-[0.9375rem]",
};

export function Frame({
  title,
  detail,
  aside,
  header,
  footer,
  children,
  size = "medium",
  level = 3,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: FrameProps) {
  const Title = `h${level}` as const;
  const bar = "flex min-h-9 flex-wrap items-center gap-x-3 gap-y-1 px-[calc(var(--rim)+0.375rem)]";
  const over =
    header ??
    ((title || detail || aside) && (
      <>
        <div className="flex min-w-0 flex-1 items-baseline gap-2">
          {title && <Title className="truncate font-medium tracking-[-0.005em]">{title}</Title>}
          {detail && <span className="shrink-0 text-(--btn-muted) tabular-nums">{detail}</span>}
        </div>
        {aside && <div className="flex shrink-0 items-center gap-1.5">{aside}</div>}
      </>
    ));
  return (
    <div
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "w-full min-w-0 rounded-[min(1rem,var(--btn-corner))] p-(--rim) text-start",
        edged,
        "[--fill:var(--btn-shell)]",
        rooms[size],
      )}
    >
      {over && <div className={cn(bar, "pb-(--rim)")}>{over}</div>}
      <div className="grid min-w-0 gap-(--rim) [&>[data-kazi]]:rounded-[max(0px,calc(min(1rem,var(--btn-corner))-var(--rim)))]">
        {children}
      </div>
      {footer && <div className={cn(bar, "pt-(--rim) text-(--btn-muted)")}>{footer}</div>}
    </div>
  );
}
