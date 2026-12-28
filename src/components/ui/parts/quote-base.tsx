"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { MaybeLink } from "./article-parts";
import { dress } from "./dress";

export type QuoteBaseProps = Omit<ComponentProps<"figure">, "children"> &
  Look & {
    /** What was said. */
    children?: ReactNode;
    /** Who said it. */
    by?: string;
    /** What they do, or where it is from. */
    detail?: string;
    /** Where it can be read in full. */
    href?: string;
    /** A line at the side, lines above and below, or a large mark. */
    variant?: "line" | "rules" | "mark";
    /** How large the words are. */
    size?: "medium" | "large";
  };

export function QuoteBase({
  children,
  by,
  detail,
  href,
  variant = "line",
  size = "medium",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  end,
  ...props
}: QuoteBaseProps & {
  /** Beside who said it. */
  end?: ReactNode;
}) {
  const middle = variant === "rules";
  return (
    <figure
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "@container m-0 w-full min-w-0",
        middle ? "border-y border-(--btn-line) py-7 text-center" : "text-start",
        variant === "line" && "border-s-2 border-(--btn-tone) ps-6",
      )}
    >
      {variant === "mark" && (
        <svg aria-hidden viewBox="0 0 34 26" className="mb-4 block h-6 fill-(--btn-tone) rtl:-scale-x-100">
          <path d="M14 2C6 5 2 10.5 2 17.5C2 22 4.6 25 8.2 25C11.4 25 13.8 22.6 13.8 19.4C13.8 16.3 11.6 14.1 8.6 14.1C8.1 14.1 7.6 14.2 7.3 14.3C7.9 10.4 10.8 6.9 15.4 4.7ZM32 2C24 5 20 10.5 20 17.5C20 22 22.6 25 26.2 25C29.4 25 31.8 22.6 31.8 19.4C31.8 16.3 29.6 14.1 26.6 14.1C26.1 14.1 25.6 14.2 25.3 14.3C25.9 10.4 28.8 6.9 33.4 4.7Z" />
        </svg>
      )}
      <blockquote
        cite={href}
        className={cn(
          "m-0 font-medium text-balance",
          size === "large"
            ? "text-2xl leading-[1.25] tracking-[-0.03em] @lg:text-[2rem]"
            : "text-xl leading-snug tracking-[-0.02em]",
        )}
      >
        {children}
      </blockquote>
      {(by || detail || end) && (
        <figcaption
          className={cn("mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm", middle && "justify-center")}
        >
          <span>
            {by && (
              <MaybeLink href={href} className="font-medium">
                {by}
              </MaybeLink>
            )}
            {detail && <span className={cn("text-(--btn-muted)", by && "ms-2")}>{detail}</span>}
          </span>
          {end}
        </figcaption>
      )}
    </figure>
  );
}
