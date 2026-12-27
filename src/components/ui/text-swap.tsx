"use client";

import { useEffect, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { useStill } from "./parts/button-parts";
import { dress } from "./parts/dress";

export type TextSwapProps = Omit<ComponentProps<"span">, "children"> &
  Look & {
    /** What it says now. When it changes, the old words go and the new ones come. */
    children?: ReactNode;
    /** Tells one from the next, when what is in it is more than words. */
    value?: string | number;
    /** What it is on the page. */
    as?: "span" | "p" | "h1" | "h2" | "h3" | "h4" | "div";
    /** Everything it may say. It then has room for the longest, so nothing beside it moves. */
    among?: readonly ReactNode[];
    /** How many lines it has room for. */
    lines?: number;
    /** The way the words go: up for the next one, and down for the one before. */
    direction?: "up" | "down";
    /** Says each new one to screen readers. */
    announces?: boolean;
  };

type Said = { id: number; value: unknown; words: ReactNode };

export function TextSwap({
  children,
  value,
  as: Tag = "span",
  among,
  lines = 1,
  direction = "up",
  announces = false,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: TextSwapProps) {
  const still = useStill(motion);
  const tells = value ?? (typeof children === "string" || typeof children === "number" ? children : 0);
  const [now, setNow] = useState<Said>({ id: 0, value: tells, words: children });
  const [old, setOld] = useState<Said | null>(null);
  if (now.value !== tells) {
    setOld(still ? null : now);
    setNow({ id: now.id + 1, value: tells, words: children });
  } else if (now.words !== children) setNow({ ...now, words: children });
  useEffect(() => {
    if (!old) return;
    const timer = setTimeout(() => setOld(null), 300);
    return () => clearTimeout(timer);
  }, [old]);
  const up = direction === "up";
  const each = "col-start-1 row-start-1 min-w-0";
  const moves = "transition-[opacity,translate] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]";
  return (
    <Tag
      {...(props as object)}
      {...dress(
        { accent, theme, motion, corners, className, style: { minHeight: `${lines}lh`, ...style } },
        "relative inline-grid max-w-full items-start justify-items-start align-bottom",
      )}
    >
      {among?.map((words, index) => (
        <span key={`room-${index}`} aria-hidden inert className={cn(each, "invisible")}>
          {words}
        </span>
      ))}
      {[old, now].map((said) => {
        if (!said) return null;
        const gone = said !== now;
        return (
          <span
            key={said.id}
            aria-hidden={gone || undefined}
            inert={gone}
            className={cn(
              each,
              !still && moves,
              gone
                ? cn(
                    "pointer-events-none absolute start-0 top-0 w-max max-w-full opacity-0",
                    up ? "-translate-y-[0.4em]" : "translate-y-[0.4em]",
                  )
                : !still &&
                    said.id > 0 &&
                    cn("starting:opacity-0", up ? "starting:translate-y-[0.4em]" : "starting:-translate-y-[0.4em]"),
            )}
          >
            {said.words}
          </span>
        );
      })}
      {announces && (
        <span role="status" className="sr-only">
          {now.id > 0 && now.words}
        </span>
      )}
    </Tag>
  );
}
