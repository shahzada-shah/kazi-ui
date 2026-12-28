"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Byline, MaybeLink, type ArticleAuthor, type DateWords } from "./parts/article-parts";
import { dress } from "./parts/dress";

export type { ArticleAuthor };
export type ArticleHeaderProps = Omit<ComponentProps<"header">, "title" | "children"> &
  Look &
  DateWords & {
    /** The title of the article. */
    title?: ReactNode;
    /** What it is about, in a sentence or two. */
    summary?: ReactNode;
    /** The section it is in. */
    category?: { name: string; href?: string };
    /** Who wrote it. */
    authors?: readonly ArticleAuthor[];
    /** The day it came out, such as `2027-05-04`. */
    date?: string;
    /** The day it was last changed. */
    updated?: string;
    /** How many minutes it takes to read. */
    minutes?: number;
    /** How many words it has. It works out the minutes from them. */
    words?: number;
    /** A picture under the title: its address, or an element of your own. */
    cover?: ReactNode;
    /** What the picture shows. */
    coverAlt?: string;
    /** A line under the picture. */
    caption?: ReactNode;
    /** Starts at the side, or stands in the middle. */
    align?: "start" | "center";
    /** Buttons at the end of the line with the author, such as one to share. */
    actions?: ReactNode;
  };

/** What most people read in a minute. */
const PACE = 230;

export function ArticleHeader({
  title = "Untitled",
  summary,
  category,
  authors,
  date,
  updated,
  minutes,
  words,
  cover,
  coverAlt = "",
  caption,
  align = "start",
  actions,
  locale,
  timeZone,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: ArticleHeaderProps) {
  const middle = align === "center";
  return (
    <header
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "@container w-full min-w-0",
        middle ? "text-center" : "text-start",
      )}
    >
      {category && (
        <p className="mb-3 text-sm font-medium text-(--btn-muted)">
          <MaybeLink href={category.href}>{category.name}</MaybeLink>
        </p>
      )}
      <h1
        className={cn(
          "text-[1.875rem] leading-[1.1] font-semibold tracking-[-0.035em] text-balance @lg:text-[2.5rem]",
          middle && "mx-auto max-w-[20ch]",
        )}
      >
        {title}
      </h1>
      {summary && (
        <p
          className={cn(
            "mt-4 max-w-[60ch] text-lg leading-normal text-pretty text-(--btn-muted)",
            middle && "mx-auto text-balance",
          )}
        >
          {summary}
        </p>
      )}
      <div
        className={cn(
          "mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 empty:hidden",
          middle ? "justify-center" : "justify-between",
        )}
      >
        <Byline
          authors={authors}
          date={date}
          updated={updated}
          minutes={minutes ?? (words === undefined ? undefined : words / PACE)}
          size={36}
          looks={{ accent, theme, motion, corners }}
          locale={locale}
          timeZone={timeZone}
        />
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
      {cover && (
        <figure className="mx-0 mt-8 mb-0">
          <div className="aspect-[16/9] overflow-clip rounded-[min(1rem,var(--btn-corner))] bg-(--btn-soft) [&>*]:block [&>*]:size-full [&>*]:object-cover">
            {typeof cover === "string" ? <img src={cover} alt={coverAlt} /> : cover}
          </div>
          {caption && <figcaption className="mt-2.5 text-[0.8125rem] text-(--btn-muted)">{caption}</figcaption>}
        </figure>
      )}
    </header>
  );
}
