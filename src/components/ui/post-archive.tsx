"use client";

import { onScreen } from "@/lib/on-screen";
import { useState, type ComponentProps, type ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { writeDay, type DateWords } from "./parts/article-parts";
import { fact, line } from "./parts/button-parts";
import { dress } from "./parts/dress";

export type ArchivePost = {
  title: string;
  href: string;
  /** The day it came out, such as `2027-05-04`. */
  date: string;
  /** What it is about. */
  tags?: readonly string[];
};
export type PostArchiveProps = Omit<ComponentProps<"div">, "children"> &
  Look &
  DateWords & {
    /** All posts, in any order. */
    posts?: readonly ArchivePost[];
    /** The tag it shows, when you keep that yourself. An empty one shows all. */
    tag?: string;
    /** The tag it shows at the start. */
    defaultTag?: string;
    /** Runs with the tag someone picks. */
    onTagChange?: (tag: string) => void;
    /** Shows this many of each year at first. */
    perYear?: number;
    /** What the button for all posts says. */
    allLabel?: string;
    /** The level of the years in the outline of the page. */
    level?: 2 | 3 | 4;
    /** What it says without posts. */
    empty?: ReactNode;
  };

const NONE: readonly ArchivePost[] = [];

export function PostArchive({
  posts = NONE,
  tag,
  defaultTag = "",
  onTagChange,
  perYear = Infinity,
  allLabel = "All",
  level = 2,
  empty = "Nothing here yet",
  locale,
  timeZone,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: PostArchiveProps) {
  const [kept, keep] = useKept(tag, defaultTag, onTagChange);
  const [opened, setOpened] = useState<readonly string[]>([]);
  const Year = `h${level}` as "h2";
  const count = new Map<string, number>();
  for (const { tags } of posts) for (const each of tags ?? []) count.set(each, (count.get(each) ?? 0) + 1);
  const tags = [...count].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const years = new Map<string, ArchivePost[]>();
  for (const post of posts
    .filter((each) => !kept || each.tags?.includes(kept))
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))) {
    const year = writeDay(post.date, { locale, timeZone }, { year: "numeric" });
    years.set(year, [...(years.get(year) ?? []), post]);
  }
  const chip = (name: string, label: string, many: number) => (
    <button
      key={name}
      type="button"
      aria-pressed={kept === name}
      onClick={() => keep(name)}
      className={cn(
        "flex h-7 cursor-pointer items-center gap-1.5 rounded-(--btn-corner) px-3 text-[0.8125rem] transition-colors duration-150",
        kept === name
          ? "bg-(--btn-solid) text-(--btn-on)"
          : "bg-(--btn-soft) text-(--btn-text) hover:bg-(--btn-soft-hover)",
        line,
      )}
    >
      {label}
      <span className={cn("opacity-70", fact)}>{many}</span>
    </button>
  );
  return (
    <div
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "@container w-full min-w-0 text-start text-sm [--btn-corner:var(--corner,9999px)]",
      )}
    >
      {tags.length > 0 && (
        <div role="group" aria-label="Topics" className="mb-6 flex flex-wrap gap-1.5">
          {chip("", allLabel, posts.length)}
          {tags.map(([name, many]) => chip(name, name, many))}
        </div>
      )}
      {years.size === 0 && <p className="py-8 text-center text-(--btn-muted)">{empty}</p>}
      {[...years].map(([year, own]) => {
        const all = opened.includes(year) || own.length <= perYear;
        return (
          <section
            key={year}
            aria-label={year}
            className="grid gap-x-6 gap-y-1 border-t border-(--btn-line) py-4 @md:grid-cols-[4.5rem_minmax(0,1fr)]"
          >
            <Year className="py-1.5 text-base leading-snug font-semibold tracking-[-0.01em] tabular-nums">{year}</Year>
            <div>
              <ul ref={onScreen} role="list" className="kazi-list m-0 list-none p-0">
                {own.slice(0, all ? undefined : perYear).map((post) => (
                  <li key={post.href}>
                    <a
                      href={post.href}
                      className={cn(
                        "group/post flex items-baseline gap-4 rounded-[2px] py-1.5 text-inherit no-underline",
                        line,
                      )}
                    >
                      <span className="min-w-0 flex-1 text-[0.9375rem] text-pretty decoration-(--btn-faint) underline-offset-4 group-hover/post:underline">
                        {post.title}
                      </span>
                      <time dateTime={post.date} className={cn("shrink-0 text-(--btn-muted)", fact)}>
                        {writeDay(post.date, { locale, timeZone }, { month: "short", day: "2-digit" })}
                      </time>
                    </a>
                  </li>
                ))}
              </ul>
              {!all && (
                <button
                  type="button"
                  onClick={() => setOpened([...opened, year])}
                  className={cn(
                    "mt-1 cursor-pointer py-1 text-[0.8125rem] text-(--btn-muted) underline decoration-(--btn-faint) underline-offset-4 hover:text-(--btn-text)",
                    line,
                  )}
                >
                  {own.length - perYear} more from {year}
                </button>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
