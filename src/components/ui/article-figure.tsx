"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { dress } from "./parts/dress";

export type ArticleFigureProps = Omit<ComponentProps<"figure">, "children"> &
  Look & {
    /** What it shows, when it is not a picture: a chart, a table, some code. */
    children?: ReactNode;
    /** The address of a picture. */
    src?: string;
    /** What the picture shows, for people who cannot see it. */
    alt?: string;
    /** What to know about it. */
    caption?: ReactNode;
    /** Its number, such as `Figure 2`, so the text can name it. */
    number?: ReactNode;
    /** Who made it. */
    credit?: ReactNode;
    /** The words under it, or beside it where there is room. */
    captionAt?: "below" | "beside";
    /** The shape of the picture, such as `3 / 2`. */
    ratio?: string;
    /** Puts what it shows on a surface with some room around it. */
    framed?: boolean;
  };

export function ArticleFigure({
  children,
  src,
  alt = "",
  caption,
  number,
  credit,
  captionAt = "below",
  ratio,
  framed = false,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: ArticleFigureProps) {
  const beside = captionAt === "beside";
  return (
    <figure
      {...props}
      {...dress({ accent, theme, motion, corners, className, style }, "@container m-0 w-full min-w-0 text-start")}
    >
      <div className={cn("grid gap-3", beside && "@xl:grid-cols-[minmax(0,1fr)_11rem] @xl:items-end @xl:gap-6")}>
        <div
          className={cn(
            "min-w-0",
            (src || framed) && "overflow-clip rounded-[min(0.75rem,var(--btn-corner))]",
            framed && "border border-(--btn-line) bg-(--btn-soft) p-5",
          )}
        >
          {children ?? (
            <img src={src} alt={alt} className="block h-auto w-full object-cover" style={{ aspectRatio: ratio }} />
          )}
        </div>
        {(caption || number || credit) && (
          <figcaption
            className={cn(
              "text-[0.8125rem] leading-relaxed text-pretty text-(--btn-muted)",
              beside && "@xl:border-t @xl:border-(--btn-line) @xl:pt-3",
            )}
          >
            {number && <span className="me-2 font-medium text-(--btn-text)">{number}</span>}
            {caption}
            {credit && <span className={cn(caption || number ? "ms-2" : "", "opacity-90")}>Credit: {credit}</span>}
          </figcaption>
        )}
      </div>
    </figure>
  );
}
