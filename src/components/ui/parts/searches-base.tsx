"use client";

import { onScreen } from "@/lib/on-screen";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { line } from "./button-parts";
import { StateMark } from "./state-mark";
import { SearchIcon } from "./signs";
import { dress } from "./dress";

export type SearchSource = {
  title: string;
  href: string;
  /** Where it is from. Left out, it is the name of the site. */ site?: string;
};
export type SearchStep = {
  id: string;
  /** What was searched for. */
  query: string;
  /** What was read. */
  sources?: readonly SearchSource[];
  /** It still looks. */
  running?: boolean;
};

export type SearchesBaseProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** The searches, in the order they ran. */
    searches?: readonly SearchStep[];
    /** What it is, for screen readers. */
    label?: string;
    /** What it says while one runs. */
    runningLabel?: string;
  };

const NONE: readonly SearchStep[] = [];
const siteOf = (href: string) => /^https?:\/\/(?:www\.)?([^/?#]+)/.exec(href)?.[1] ?? "";

export function SearchesBase({
  searches = NONE,
  label = "Searches",
  runningLabel = "Searching",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  wrap,
  ...props
}: SearchesBaseProps & {
  /** Puts something around the list. */
  wrap?: (list: ReactNode) => ReactNode;
}) {
  const running = searches.find((each) => each.running);
  const list = (
    <ol ref={onScreen} aria-label={label} className="kazi-list grid gap-4">
      {searches.map(({ id, query, sources = [], running: looks }) => (
        <li key={id} className="flex min-w-0 gap-2.5">
          {looks ? (
            <StateMark state="current" labels={{ current: runningLabel }} className="mt-0.5" />
          ) : (
            <SearchIcon size={16} className="mt-0.5 shrink-0 text-(--btn-muted)" />
          )}
          <div className="min-w-0 flex-1">
            <p className="font-medium text-pretty">{query}</p>
            {sources.length > 0 && (
              <ul ref={onScreen} className="kazi-list mt-1.5 grid gap-1">
                {sources.map(({ title, href, site = siteOf(href) }) => (
                  <li key={href} className="flex min-w-0">
                    <a
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      className={cn(
                        "flex min-w-0 items-baseline gap-2 text-[0.8125rem] text-(--btn-muted) no-underline transition-colors duration-150 hover:text-(--btn-text)",
                        line,
                      )}
                    >
                      <span className="min-w-0 truncate underline decoration-(--btn-faint) underline-offset-3">
                        {title}
                      </span>
                      {site && <span className="shrink-0 font-mono text-[0.75rem]">{site}</span>}
                      <span className="sr-only"> (opens a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
  return (
    <div
      {...props}
      {...dress({ accent, theme, motion, corners, className, style }, "w-full min-w-0 text-start text-sm")}
    >
      <span role="status" className="sr-only">
        {running ? `${runningLabel}: ${running.query}` : ""}
      </span>
      {wrap ? wrap(list) : list}
    </div>
  );
}
