"use client";

import { onScreen } from "@/lib/on-screen";
import { useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Button } from "./button";
import { fact, line, lineInside } from "./parts/button-parts";
import { dress, panel } from "./parts/dress";
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon } from "./parts/signs";

export type SeriesPart = {
  id: string;
  title: string;
  /** Where it is. Left out, it is not out yet. */
  href?: string;
  /** How many minutes it takes to read. */
  minutes?: number;
};
export type SeriesNavProps = Omit<ComponentProps<"nav">, "children" | "title"> &
  Look & {
    /** What the series is called. */
    title?: ReactNode;
    /** Its parts, in order. */
    parts?: readonly SeriesPart[];
    /** The part this page is. */
    current?: string;
    /** The parts someone has read. */
    read?: readonly string[];
    /** Shows at most this many at first, around the one this page is. */
    most?: number;
    /** What a part without an address says. */
    soon?: string;
    /** What the last line leads to: the parts before and after. */
    labels?: { before?: string; after?: string };
  };

const NONE: readonly SeriesPart[] = [];
const UNREAD: readonly string[] = [];

export function SeriesNav({
  title = "In this series",
  parts = NONE,
  current,
  read = UNREAD,
  most = 5,
  soon = "Soon",
  labels,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: SeriesNavProps) {
  const [all, setAll] = useState(false);
  const at = parts.findIndex(({ id }) => id === current);
  const cut = !all && parts.length > most;
  const start = cut ? Math.max(0, Math.min(parts.length - most, at - Math.floor(most / 2))) : 0;
  const shown = cut ? parts.slice(start, start + most) : parts;
  const next = at < 0 ? undefined : parts[at + 1];
  const before = parts[at - 1];
  const step = (part: SeriesPart | undefined, after: boolean) =>
    part?.href ? (
      <a
        href={part.href}
        rel={after ? "next" : "prev"}
        className={cn(
          "group/step flex min-w-0 flex-1 items-center gap-3 px-4 py-3 text-inherit no-underline transition-colors duration-150 hover:bg-(--btn-soft)",
          after && "flex-row-reverse text-end",
          lineInside,
        )}
      >
        {after ? (
          <ArrowRightIcon aria-hidden size={16} className="shrink-0 text-(--btn-muted) rtl:-scale-x-100" />
        ) : (
          <ArrowLeftIcon aria-hidden size={16} className="shrink-0 text-(--btn-muted) rtl:-scale-x-100" />
        )}
        <span className="min-w-0 flex-1">
          <span className="block text-[0.75rem] text-(--btn-muted)">
            {after ? (labels?.after ?? "Next") : (labels?.before ?? "Before")}
          </span>
          <span className="line-clamp-2 font-medium text-balance">{part.title}</span>
        </span>
      </a>
    ) : null;
  const steps = [step(before, false), step(next, true)].filter(Boolean);
  return (
    <nav
      aria-label={typeof title === "string" ? title : "Series"}
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        panel,
        "w-full min-w-0 overflow-clip text-start text-sm",
      )}
    >
      <div className="flex items-baseline justify-between gap-4 px-4 pt-4 pb-2">
        <p className="min-w-0 font-semibold tracking-[-0.01em]">{title}</p>
        <p className="shrink-0 text-[0.8125rem] text-(--btn-muted)">
          {at < 0 ? `${parts.length} parts` : `Part ${at + 1} of ${parts.length}`}
        </p>
      </div>
      <ol ref={onScreen} role="list" className="kazi-list m-0 list-none px-2 pt-0 pb-2">
        {shown.map((part, index) => {
          const here = part.id === current;
          const done = read.includes(part.id);
          const inside = (
            <>
              <span
                aria-hidden
                className={cn("grid w-5 shrink-0 place-items-center", fact, here ? "" : "text-(--btn-muted)")}
              >
                {done && !here ? <CheckIcon size={14} /> : start + index + 1}
              </span>
              <span className={cn("min-w-0 flex-1 text-pretty", here ? "font-medium" : "text-(--btn-muted)")}>
                {part.title}
                {done && <span className="sr-only">, read</span>}
              </span>
              <span className={cn("shrink-0 text-(--btn-muted)", fact)}>
                {part.href || here ? part.minutes !== undefined && `${part.minutes} min` : soon}
              </span>
            </>
          );
          const row = "flex items-baseline gap-3 rounded-[min(0.5rem,var(--btn-corner))] px-2 py-1.5";
          return (
            <li key={part.id}>
              {part.href && !here ? (
                <a
                  href={part.href}
                  className={cn(
                    row,
                    "text-inherit no-underline transition-colors duration-150 hover:bg-(--btn-soft) hover:[&>span]:text-(--btn-text)",
                    line,
                  )}
                >
                  {inside}
                </a>
              ) : (
                <span aria-current={here ? "page" : undefined} className={cn(row, here && "bg-(--btn-soft)")}>
                  {inside}
                </span>
              )}
            </li>
          );
        })}
      </ol>
      {parts.length > most && (
        <div className="px-3 pb-3">
          <Button
            {...{ accent, theme, motion, corners }}
            size="small"
            variant="quiet"
            aria-expanded={all}
            onClick={() => setAll(!all)}
          >
            {all ? "Show fewer" : `Show all ${parts.length}`}
          </Button>
        </div>
      )}
      {steps.length > 0 && (
        <div className="flex divide-x divide-(--btn-line) border-t border-(--btn-line) rtl:divide-x-reverse">
          {step(before, false)}
          {step(next, true)}
        </div>
      )}
    </nav>
  );
}
