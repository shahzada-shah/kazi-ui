"use client";

import { useRef, type ComponentProps, type ReactNode } from "react";
import { useReflow } from "@/hooks/use-reflow";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Avatar } from "../avatar";
import { fact, lineInside, useStill } from "./button-parts";
import type { ButtonSize } from "./button-props";
import { dress, panel } from "./dress";
import { ArrowDownIcon, ArrowUpIcon, MinusIcon } from "./signs";

export type LeaderboardRow = {
  id: string;
  name: string;
  /** A quieter line under it, such as a team. */
  detail?: ReactNode;
  picture?: string;
  /** What counts. The highest stands first. */
  value: number;
  /** The place they had before. `null` is someone new. */
  before?: number | null;
};
export type RanksBaseProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** The people or things, in any order. */
    rows?: readonly LeaderboardRow[];
    /** What is counted, such as `Crossings`. */
    metric?: string;
    /** What it ranks, for screen readers. */
    label?: string;
    /** Which one is you. That row is marked. */
    me?: string;
    /** Writes a value. */
    format?: (value: number) => string;
    /** The lowest stands first, as for a time. */
    lowest?: boolean;
    /** How high the list may get before it scrolls, such as `20rem`. */
    maxHeight?: string;
    /** How large the rows are. */
    size?: ButtonSize;
    /** What it says without rows. */
    empty?: ReactNode;
    /** The language of the numbers. */
    locale?: string;
  };

const NONE: readonly LeaderboardRow[] = [];
const paces = {
  small: "text-[0.8125rem] [--y:0.375rem]",
  medium: "text-sm [--y:0.5rem]",
  large: "text-[0.9375rem] [--y:0.75rem]",
};

/** The same value has the same place, and the next one counts all before it. */
export function ranked(rows: readonly LeaderboardRow[], lowest: boolean) {
  const sorted = [...rows].sort((a, b) => (lowest ? a.value - b.value : b.value - a.value));
  return sorted.map((row) => ({ ...row, rank: sorted.findIndex(({ value }) => value === row.value) + 1 }));
}

function Move({ rank, before }: { rank: number; before?: number | null }) {
  if (before === undefined) return null;
  if (before === null) return <span className="text-[0.8125rem] text-(--btn-muted)">New</span>;
  const by = before - rank;
  const Sign = by > 0 ? ArrowUpIcon : by < 0 ? ArrowDownIcon : MinusIcon;
  return (
    <span
      className={cn("inline-flex items-center gap-0.5", fact, by > 0 ? "text-(--btn-green)" : "text-(--btn-muted)")}
    >
      <Sign aria-hidden className="size-3" />
      <span className="sr-only">{by > 0 ? "Up " : by < 0 ? "Down " : "Same place"}</span>
      {by !== 0 && Math.abs(by)}
    </span>
  );
}

export function RanksBase({
  rows = NONE,
  metric = "Points",
  label = "Leaderboard",
  me,
  format,
  lowest = false,
  maxHeight,
  size = "medium",
  empty = "Nobody yet",
  locale = "en-US",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  head,
  sticks = false,
  ...props
}: RanksBaseProps & {
  /** Stands over the list. */
  head?: ReactNode;
  /** Keeps your row in view while the list scrolls. */
  sticks?: boolean;
}) {
  const looks = { accent, theme, motion, corners };
  const still = useStill(motion);
  const body = useRef<HTMLTableSectionElement>(null);
  useReflow(body, !still);
  const all = ranked(rows, lowest);
  const moves = rows.some(({ before }) => before !== undefined);
  const write = format ?? ((value: number) => new Intl.NumberFormat(locale).format(value));
  const top =
    "sticky top-0 z-2 border-b border-(--btn-line) bg-(--btn-panel) py-2 text-[0.8125rem] font-normal text-(--btn-muted)";
  return (
    <div
      {...props}
      {...dress({ ...looks, className, style }, panel, "w-full min-w-0 overflow-clip text-start", paces[size])}
    >
      {head}
      <div
        role={maxHeight ? "region" : undefined}
        aria-label={maxHeight ? label : undefined}
        tabIndex={maxHeight ? 0 : undefined}
        data-scroll=""
        className={cn(
          maxHeight && cn("overflow-y-auto overscroll-contain rounded-[inherit] [scrollbar-width:thin]", lineInside),
        )}
        style={{ maxHeight }}
      >
        <table className="w-full border-separate border-spacing-0">
          <caption className="sr-only">{label}</caption>
          <thead>
            <tr>
              <th scope="col" className={cn(top, "w-px ps-4 pe-2 text-end")}>
                <span aria-hidden>#</span>
                <span className="sr-only">Place</span>
              </th>
              <th scope="col" className={cn(top, "px-2 text-start")}>
                Name
              </th>
              {moves && (
                <th scope="col" className={cn(top, "w-px px-2 text-end")}>
                  <span className="sr-only">Since the last time</span>
                </th>
              )}
              <th scope="col" className={cn(top, "w-px ps-3 pe-4 text-end whitespace-nowrap")}>
                {metric}
              </th>
            </tr>
          </thead>
          <tbody ref={body} className="relative">
            {all.map(({ id, name, detail, picture, value, before, rank }) => {
              const mine = id === me;
              return (
                <tr
                  key={id}
                  data-flow={id}
                  aria-current={mine || undefined}
                  className={cn(
                    "group/rank *:border-b *:border-(--btn-line) last:*:border-b-0 *:py-(--y)",
                    mine && "*:bg-(--btn-shell)",
                    mine && sticks && "sticky top-9 bottom-0 z-1 *:border-t *:border-t-transparent",
                  )}
                >
                  <td className={cn("ps-4 pe-2 text-end", fact, rank <= 3 ? "font-medium" : "text-(--btn-muted)")}>
                    {rank}
                  </td>
                  <th scope="row" className="max-w-0 px-2 text-start font-medium">
                    <span className="flex items-center gap-2.5">
                      <Avatar {...looks} aria-hidden name={name} src={picture} size={size === "small" ? 24 : 28} />
                      <span className="min-w-0 leading-snug">
                        <span className="flex gap-1.5">
                          <span className="truncate">{name}</span>
                          {mine && <span className="shrink-0 font-normal text-(--btn-muted)">(you)</span>}
                        </span>
                        {detail && (
                          <span className="block truncate text-[0.8125rem] font-normal text-(--btn-muted)">
                            {detail}
                          </span>
                        )}
                      </span>
                    </span>
                  </th>
                  {moves && (
                    <td className="px-2 text-end">
                      <Move rank={rank} before={before} />
                    </td>
                  )}
                  <td className={cn("ps-3 pe-4 text-end whitespace-nowrap", fact)}>{write(value)}</td>
                </tr>
              );
            })}
            {all.length === 0 && (
              <tr>
                <td colSpan={moves ? 4 : 3} className="px-4 py-10 text-center text-(--btn-muted)">
                  {empty}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
