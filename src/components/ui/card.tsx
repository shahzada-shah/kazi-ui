"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { edged, line, useStill } from "./parts/button-parts";
import { dress } from "./parts/dress";
import { Smooth } from "./parts/smooth";

export type CardProps = Omit<ComponentProps<"div">, "title"> &
  Look & {
    /** What it is about. */
    title?: ReactNode;
    /** A quieter line under the title. */
    description?: ReactNode;
    /** A few quiet words or a small button across from the title. */
    aside?: ReactNode;
    /** A picture at the top: its address, or an element of your own. */
    image?: ReactNode;
    /** What the picture shows, for screen readers. */
    imageAlt?: string;
    /** What is in it. */
    children?: ReactNode;
    /** Under the panel, on the frame around it: buttons, or a line about when. */
    footer?: ReactNode;
    /** Makes the whole card a link. Buttons in it still work on their own. */
    href?: string;
    /** Surface has a line around it. Tile is a quiet fill, for a card on a surface. */
    variant?: "surface" | "tile";
    /** The room inside. */
    size?: "small" | "medium" | "large";
    /** Grows and shrinks in one calm move when what is in it changes. */
    smooth?: boolean;
    /** The level of the title as a heading, so it fits in the outline of the page. */
    level?: 2 | 3 | 4 | 5 | 6;
  };

const rooms = {
  small: "[--room:0.875rem] text-[0.8125rem]",
  medium: "[--room:1.25rem] text-sm",
  large: "[--room:1.5rem] text-[0.9375rem]",
};

export function Card({
  title,
  description,
  aside,
  image,
  imageAlt = "",
  children,
  footer,
  href,
  variant = "surface",
  size = "medium",
  level = 3,
  smooth = false,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: CardProps) {
  const Title = `h${level}` as const;
  const still = useStill(motion);
  const framed = footer !== undefined;
  const fill = variant === "tile" ? "[--fill:var(--btn-soft)]" : "[--fill:var(--btn-panel)]";
  return (
    <div
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "group/card relative flex w-full min-w-0 flex-col rounded-[min(1rem,var(--btn-corner))] text-start",
        rooms[size],
        variant === "tile" ? "border border-transparent bg-(--fill)" : edged,
        framed && variant === "surface" ? "[--fill:var(--btn-shell)]" : fill,
        href && "transition-colors duration-200 hover:[--btn-edge:linear-gradient(var(--btn-faint),var(--btn-faint))]",
        motion && "moves",
      )}
    >
      <div
        className={cn(
          "flex min-w-0 flex-1 flex-col",
          framed &&
            variant === "surface" &&
            "m-1 mb-0 rounded-[max(0px,calc(min(1rem,var(--btn-corner))-0.3125rem))] border border-(--btn-line) bg-(--btn-panel)",
        )}
      >
        {image && (
          <div className="p-1 pb-0">
            <div className="overflow-clip rounded-[min(0.6875rem,var(--btn-corner))] [&_img]:block [&_img]:w-full">
              {typeof image === "string" ? (
                <img src={image} alt={imageAlt} className="aspect-video object-cover" />
              ) : (
                image
              )}
            </div>
          </div>
        )}
        {(title || description || aside) && (
          <div
            className={cn("flex items-start gap-3 px-(--room) pt-(--room)", children === undefined && "pb-(--room)")}
          >
            <div className="min-w-0 flex-1">
              {title && (
                <Title className="text-[1.0667em] leading-snug font-semibold tracking-[-0.01em] text-pretty">
                  {href ? (
                    <a
                      href={href}
                      className={cn(
                        "text-inherit no-underline after:absolute after:inset-0 after:rounded-[min(1rem,var(--btn-corner))] focus-visible:after:outline-1 focus-visible:after:outline-offset-2 focus-visible:after:outline-solid focus-visible:after:outline-(--btn-muted)",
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
              {description && <p className="mt-1 leading-normal text-pretty text-(--btn-muted)">{description}</p>}
            </div>
            {aside && <div className="relative z-1 shrink-0 text-(--btn-muted)">{aside}</div>}
          </div>
        )}
        {children !== undefined && (
          <Smooth on={smooth} still={still}>
            <div
              className={cn(
                "min-w-0 flex-1 px-(--room) pb-(--room) leading-normal",
                title || description || aside ? "pt-3" : "pt-(--room)",
                href && "[&_:is(a,button,input)]:relative [&_:is(a,button,input)]:z-1",
              )}
            >
              {children}
            </div>
          </Smooth>
        )}
      </div>
      {framed && (
        <div
          className={cn(
            "flex min-h-11 flex-wrap items-center gap-2 px-[calc(var(--room)+0.3125rem)] py-2 text-(--btn-muted)",
            variant === "tile" && "px-(--room) pb-3",
            href && "[&_:is(a,button,input)]:relative [&_:is(a,button,input)]:z-1",
          )}
        >
          {footer}
        </div>
      )}
    </div>
  );
}
