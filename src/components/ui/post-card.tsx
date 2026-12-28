"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Byline, type ArticleAuthor, type DateWords } from "./parts/article-parts";
import { useStill } from "./parts/button-parts";
import { dress } from "./parts/dress";

export type PostCardProps = Omit<ComponentProps<"article">, "title" | "children"> &
  Look &
  DateWords & {
    /** The title of the article. */
    title?: string;
    /** Where it is. All of the card leads there. */
    href?: string;
    /** The first lines, or what it is about. */
    summary?: ReactNode;
    /** The section it is in. */
    category?: string;
    /** Who wrote it. */
    authors?: readonly ArticleAuthor[];
    /** The day it came out, such as `2027-05-04`. */
    date?: string;
    /** How many minutes it takes to read. */
    minutes?: number;
    /** A picture: its address, or an element of your own. */
    image?: ReactNode;
    /** The picture over the words, beside them, or large for the one that matters most. */
    layout?: "stacked" | "row" | "featured";
    /** The level of its title in the outline of the page. */
    level?: 2 | 3 | 4;
  };

export function PostCard({
  title = "Untitled",
  href,
  summary,
  category,
  authors,
  date,
  minutes,
  image,
  layout = "stacked",
  level = 3,
  locale,
  timeZone,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: PostCardProps) {
  const Title = `h${level}` as "h3";
  const still = useStill(motion);
  const [row, large] = [layout === "row", layout === "featured"];
  return (
    <article
      {...props}
      {...dress({ accent, theme, motion, corners, className, style }, "@container w-full min-w-0 text-start text-sm")}
    >
      {/* The link covers all of it, and what stands in front can still be pressed. */}
      <div
        className={cn(
          "group/post relative flex",
          row ? "items-start gap-5" : "flex-col gap-4",
          large && "@xl:grid @xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] @xl:items-center @xl:gap-8",
        )}
      >
        {image && (
          <div
            className={cn(
              "overflow-clip rounded-[min(0.75rem,var(--btn-corner))] bg-(--btn-soft) [&>*]:block [&>*]:size-full [&>*]:object-cover",
              !still && "[&>*]:transition-[scale] [&>*]:duration-500 [&>*]:ease-[cubic-bezier(0.22,1,0.36,1)]",
              !still && href && "group-hover/post:[&>*]:scale-[1.025]",
              row ? "order-last aspect-[4/3] w-28 shrink-0 @md:w-40" : "aspect-[16/10] w-full",
            )}
          >
            {typeof image === "string" ? <img src={image} alt="" /> : image}
          </div>
        )}
        <div className="min-w-0 flex-1">
          {category && <p className="mb-1.5 text-[0.8125rem] font-medium text-(--btn-muted)">{category}</p>}
          <Title
            className={cn(
              "font-semibold text-balance",
              large
                ? "text-2xl leading-tight tracking-[-0.03em] @xl:text-[1.75rem]"
                : "text-lg leading-snug tracking-[-0.02em]",
            )}
          >
            {href ? (
              <a
                href={href}
                className="text-inherit no-underline decoration-(--btn-faint) underline-offset-4 outline-none after:absolute after:inset-0 after:rounded-[min(0.75rem,var(--btn-corner))] group-hover/post:underline focus-visible:after:outline-1 focus-visible:after:outline-offset-4 focus-visible:after:outline-(--btn-muted) focus-visible:after:outline-solid"
              >
                {title}
              </a>
            ) : (
              title
            )}
          </Title>
          {summary && (
            <p
              className={cn(
                "mt-1.5 text-pretty text-(--btn-muted)",
                large ? "line-clamp-4 text-base" : "line-clamp-2 leading-relaxed",
              )}
            >
              {summary}
            </p>
          )}
          <Byline
            short
            authors={authors?.map(({ name }) => ({ name }))}
            date={date}
            minutes={minutes}
            looks={{ accent, theme, motion, corners }}
            locale={locale}
            timeZone={timeZone}
            className="mt-3"
          />
        </div>
      </div>
    </article>
  );
}
