"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { edged, line } from "./parts/button-parts";
import { dress } from "./parts/dress";

export type BentoGridProps = ComponentProps<"div"> &
  Look & {
    /** How many columns it has when there is room. With less, tiles go wider, and then under each other. */
    columns?: 2 | 3 | 4 | 6;
    /** How high one row is at least, such as `12rem`. */
    rowHeight?: string;
    /** The room between tiles, in pixels. */
    gap?: 6 | 8 | 12 | 16;
    /** The tiles. */
    children?: ReactNode;
  };

export type BentoTileProps = Omit<ComponentProps<"div">, "title"> &
  Look & {
    /** How many columns it takes. */
    columns?: 1 | 2 | 3 | 4 | "all";
    /** How many rows it takes. */
    rows?: 1 | 2 | 3;
    /** What it is about. */
    title?: ReactNode;
    /** A quieter line with the title. */
    description?: ReactNode;
    /** What it shows. It fills the room that the words leave. */
    children?: ReactNode;
    /** Where the words stand. */
    words?: "top" | "bottom";
    /** Lets what it shows go up to the edges. */
    flush?: boolean;
    /** Makes the whole tile a link. */
    href?: string;
    /** Surface has a line around it. Tile is a quiet fill, to let one rest among others. */
    variant?: "surface" | "tile";
    /** The level of the title as a heading, so it fits in the outline of the page. */
    level?: 2 | 3 | 4 | 5 | 6;
  };

const across = {
  2: "@xl:grid-cols-2",
  3: "@xl:grid-cols-2 @3xl:grid-cols-3",
  4: "@xl:grid-cols-2 @3xl:grid-cols-4",
  6: "@xl:grid-cols-2 @3xl:grid-cols-6",
};
const gaps = { 6: "gap-1.5", 8: "gap-2", 12: "gap-3", 16: "gap-4" };
/* Between a phone and a desk there are two columns, so everything wider than one takes both. */
const wide = {
  1: "",
  2: "@xl:col-span-2",
  3: "@xl:col-span-2 @3xl:col-span-3",
  4: "@xl:col-span-2 @3xl:col-span-4",
  all: "@xl:col-span-full",
};
const high = { 1: "", 2: "@xl:row-span-2", 3: "@xl:row-span-3" };

/** Tiles of different sizes that fill one grid without holes. */
export function BentoGrid({
  columns = 3,
  rowHeight = "11rem",
  gap = 12,
  children,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: BentoGridProps) {
  return (
    <div
      {...props}
      {...dress({ accent, theme, motion, corners, className, style }, "@container w-full min-w-0 text-start")}
    >
      <div
        className={cn("grid grid-flow-row-dense grid-cols-1", across[columns], gaps[gap])}
        style={{ gridAutoRows: `minmax(${rowHeight}, auto)` }}
      >
        {children}
      </div>
    </div>
  );
}

export function BentoTile({
  columns = 1,
  rows = 1,
  title,
  description,
  children,
  words = "bottom",
  flush = false,
  href,
  variant = "surface",
  level = 3,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: BentoTileProps) {
  const Title = `h${level}` as const;
  const says = (title || description) && (
    <div className="p-5">
      {title && (
        <Title className="text-[0.9375rem] leading-snug font-semibold tracking-[-0.01em] text-pretty">
          {href ? (
            <a
              href={href}
              className={cn(
                "text-inherit no-underline after:absolute after:inset-0 after:rounded-[inherit] focus-visible:after:outline-1 focus-visible:after:outline-offset-1 focus-visible:after:outline-solid focus-visible:after:outline-(--btn-muted)",
                line,
                "focus-visible:outline-none",
              )}
            >
              {title}
            </a>
          ) : (
            title
          )}
        </Title>
      )}
      {description && (
        <p className="mt-1 max-w-[42ch] text-sm leading-normal text-pretty text-(--btn-muted)">{description}</p>
      )}
    </div>
  );
  const above = words === "top";
  return (
    <div
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "relative flex min-w-0 flex-col overflow-clip rounded-[min(1rem,var(--btn-corner))]",
        wide[columns],
        high[rows],
        variant === "tile" ? "border border-transparent bg-(--btn-soft)" : cn(edged, "[--fill:var(--btn-panel)]"),
        href && "transition-colors duration-200 hover:[--btn-edge:linear-gradient(var(--btn-faint),var(--btn-faint))]",
      )}
    >
      {above && says}
      {children !== undefined && (
        <div
          className={cn(
            "relative flex min-h-0 min-w-0 flex-1 flex-col justify-center",
            !flush && cn("px-5", above ? "pb-5" : "pt-5", !says && "py-5"),
            flush && "[&>img]:size-full [&>img]:object-cover",
          )}
        >
          {children}
        </div>
      )}
      {!above && <div className={cn(children === undefined && "mt-auto")}>{says}</div>}
    </div>
  );
}
