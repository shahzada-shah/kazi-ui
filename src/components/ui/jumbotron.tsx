"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { dress } from "./parts/dress";

export type JumbotronProps = Omit<ComponentProps<"section">, "title"> &
  Look & {
    /** What the page is about, in one short line. */
    title?: ReactNode;
    /** A few words over the title, such as a Badge. */
    note?: ReactNode;
    /** One or two sentences under it. */
    lead?: ReactNode;
    /** One or two buttons. */
    actions?: ReactNode;
    /** Anything under all of it, such as a picture. */
    children?: ReactNode;
    /** Where the words stand. */
    align?: "start" | "center";
    /** Nothing behind it, or a quiet tile. */
    variant?: "plain" | "tile";
    /** How much room it takes. */
    size?: "small" | "medium" | "large";
    /** The level of the title as a heading. */
    level?: 1 | 2;
  };

const sizes = {
  small: "[--y:2rem] [--title:1.5rem]",
  medium: "[--y:3.5rem] [--title:clamp(1.75rem,1.25rem+2.2vw,2.5rem)]",
  large: "[--y:5.5rem] [--title:clamp(2rem,1.25rem+3.4vw,3.5rem)]",
};

export function Jumbotron({
  title,
  note,
  lead,
  actions,
  children,
  align = "center",
  variant = "plain",
  size = "medium",
  level = 1,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: JumbotronProps) {
  const Title = `h${level}` as "h1";
  const middle = align === "center";
  return (
    <section
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "relative w-full min-w-0 px-6 py-(--y)",
        sizes[size],
        middle ? "text-center" : "text-start",
        variant === "tile" && "rounded-[min(1rem,var(--btn-corner))] bg-(--btn-soft)",
      )}
    >
      <div className={cn("flex flex-col gap-4", middle ? "items-center" : "items-start")}>
        {note && <div className="text-[0.8125rem] text-(--btn-muted)">{note}</div>}
        {title && (
          <Title className="max-w-[22ch] text-(length:--title) leading-[1.08] font-semibold tracking-[-0.035em] text-balance">
            {title}
          </Title>
        )}
        {lead && <p className="max-w-[56ch] text-base leading-relaxed text-pretty text-(--btn-muted)">{lead}</p>}
        {actions && (
          <div className={cn("mt-2 flex flex-wrap items-center gap-2", middle && "justify-center")}>{actions}</div>
        )}
      </div>
      {children && <div className="mt-10">{children}</div>}
    </section>
  );
}
