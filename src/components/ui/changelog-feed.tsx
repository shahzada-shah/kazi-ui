"use client";

import { onScreen } from "@/lib/on-screen";
import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Badge } from "./badge";
import { formatDay } from "./calendar-dates";
import { fact, line, useStill } from "./parts/button-parts";
import { dress } from "./parts/dress";
import { Reveal } from "./parts/reveal";
import { ChevronDownIcon } from "./parts/signs";

export type ChangeKind = "added" | "changed" | "fixed" | "removed";
export type ChangelogRelease = {
  /** Such as `0.4.0`. */
  version: string;
  /** The day it came out, such as `"2026-06-24"`. */
  date?: string;
  /** What it is about, in a few words. */
  title?: ReactNode;
  /** A sentence or two. */
  summary?: ReactNode;
  /** What is different, one line each. */
  changes?: readonly { kind: ChangeKind; text: ReactNode }[];
  /** More, such as a picture. */
  children?: ReactNode;
  /** Its own page. The version becomes a link. */
  href?: string;
};
export type ChangelogFeedProps = Omit<ComponentProps<"ol">, "children"> &
  Look & {
    /** From the newest to the oldest. */
    releases?: readonly ChangelogRelease[];
    /** How many show what is different from the start. The others open with a press. */
    open?: number;
    /** What the kinds are called. */
    labels?: Partial<typeof words>;
    /** What it says before the first one. */
    empty?: ReactNode;
    /** The language of the dates. */
    locale?: string;
  };

const words = {
  added: "Added",
  changed: "Changed",
  fixed: "Fixed",
  removed: "Removed",
  show: "What is different",
  latest: "Latest",
};
const kinds: ChangeKind[] = ["added", "changed", "fixed", "removed"];
const NONE: readonly ChangelogRelease[] = [];

export function ChangelogFeed({
  releases = NONE,
  open = 1,
  labels,
  empty = "Nothing has come out yet",
  locale = "en-US",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: ChangelogFeedProps) {
  const id = useId();
  const say = { ...words, ...labels };
  const looks = { accent, theme, motion, corners };
  const still = useStill(motion);
  // Only what people changed themselves. The rest follows `open`.
  const [turned, setTurned] = useState<Readonly<Record<string, boolean>>>({});
  if (releases.length === 0)
    return (
      <p {...dress({ ...looks, className, style }, "w-full py-8 text-center text-sm text-(--btn-muted)")}>{empty}</p>
    );
  return (
    <ol
      role="list"
      {...props}
      {...dress({ ...looks, className, style }, "@container m-0 grid w-full min-w-0 list-none p-0 text-start text-sm")}
    >
      {releases.map(({ version, date, title, summary, changes = [], children, href }, index) => {
        const shown = turned[version] ?? index < open;
        const name = <span className="font-mono text-[0.8125rem] font-medium tracking-tight">{version}</span>;
        const own = `${id}-${index}`;
        return (
          <li
            key={version}
            className="group/release grid gap-x-8 gap-y-2 border-t border-(--btn-line) py-6 first:border-t-0 first:pt-0 last:pb-0 @xl:grid-cols-[8rem_minmax(0,1fr)]"
          >
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 @xl:flex-col @xl:items-start">
              {href ? (
                <a
                  href={href}
                  className={cn("rounded-[2px] text-inherit no-underline underline-offset-3 hover:underline", line)}
                >
                  {name}
                </a>
              ) : (
                name
              )}
              {date && (
                <time dateTime={date} className="text-[0.8125rem] text-(--btn-muted)">
                  {formatDay(date, locale, { month: "short", day: "numeric", year: "numeric" })}
                </time>
              )}
              {index === 0 && releases.length > 1 && (
                <Badge {...looks} size="small">
                  {say.latest}
                </Badge>
              )}
            </div>
            <div className="min-w-0">
              {title && (
                <h3 className="text-[1rem] leading-snug font-semibold tracking-[-0.01em] text-balance">{title}</h3>
              )}
              {summary && <p className="mt-1 leading-relaxed text-pretty text-(--btn-muted)">{summary}</p>}
              {(changes.length > 0 || children) && (
                <>
                  <button
                    type="button"
                    aria-expanded={shown}
                    aria-controls={own}
                    aria-label={`${say.show} in ${version}`}
                    onClick={() => setTurned({ ...turned, [version]: !shown })}
                    className={cn(
                      "mt-2.5 flex cursor-pointer items-center gap-1.5 rounded-[min(0.375rem,var(--btn-corner))] text-[0.8125rem] font-medium text-(--btn-muted) transition-colors duration-150 hover:text-(--btn-tone)",
                      line,
                    )}
                  >
                    {say.show}
                    {changes.length > 0 && <span className={fact}>{changes.length}</span>}
                    <ChevronDownIcon
                      aria-hidden
                      className={cn("size-3.5", !still && "transition-[rotate] duration-200", shown && "rotate-180")}
                    />
                  </button>
                  <Reveal id={own} open={shown} still={still}>
                    <div className="grid gap-4 pt-3">
                      {kinds.map((kind) => {
                        const some = changes.filter((change) => change.kind === kind);
                        return (
                          some.length > 0 && (
                            <div key={kind} className="grid gap-x-4 gap-y-1.5 @md:grid-cols-[5.5rem_minmax(0,1fr)]">
                              <Badge {...looks} size="small" variant="outline" className="justify-self-start">
                                {say[kind]}
                              </Badge>
                              <ul ref={onScreen} className="kazi-list m-0 grid list-none gap-1.5 p-0 leading-relaxed">
                                {some.map(({ text }, at) => (
                                  <li key={at} className="text-pretty">
                                    {text}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )
                        );
                      })}
                      {children}
                    </div>
                  </Reveal>
                </>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
