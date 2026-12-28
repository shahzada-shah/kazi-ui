"use client";

import { onScreen } from "@/lib/on-screen";
import { useMemo, useState, type ComponentProps, type ReactNode, type Ref, type UIEvent } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Input } from "../input";
import { fact, lineInside } from "./button-parts";
import { dress, panel } from "./dress";
import { SearchIcon } from "./signs";

export type LogLevel = "info" | "warn" | "error" | "debug";
export type LogEntry = {
  id: string;
  /** When it happened: a date, a text such as `2027-05-04T09:40:00Z`, or milliseconds. */
  time: Date | string | number;
  level?: LogLevel;
  text: string;
  /** Where it comes from, such as the name of a service. */
  source?: string;
};

export type LogsBaseProps<Entry extends LogEntry = LogEntry> = Omit<ComponentProps<"section">, "children"> &
  Look & {
    /** What happened, the oldest first. */
    entries?: readonly Entry[];
    /** What it holds, for screen readers. */
    label?: string;
    /** The levels people can pick from. */
    levels?: readonly LogLevel[];
    /** The levels that show at the start. Left out, all of them do. */
    defaultLevels?: readonly LogLevel[];
    /** Leaves out the field and the levels. */
    hideFilters?: boolean;
    /** The most it is high, such as `24rem`. It scrolls after that. */
    maxHeight?: string;
    /** The time zone of the times. */
    timeZone?: string;
    /** What it says while there is nothing. */
    empty?: ReactNode;
  };

const tones: Record<LogLevel, string> = {
  info: "text-(--btn-muted)",
  debug: "text-(--btn-muted)",
  warn: "text-(--btn-amber)",
  error: "text-(--btn-red)",
};
const ALL: readonly LogLevel[] = ["info", "warn", "error"];

export function LogsBase<Entry extends LogEntry>({
  entries = [],
  label = "Logs",
  levels = ALL,
  defaultLevels,
  hideFilters = false,
  maxHeight = "24rem",
  timeZone = "UTC",
  empty = "Nothing yet",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  tools,
  row,
  foot,
  box,
  onBoxScroll,
  live = false,
  ...props
}: LogsBaseProps<Entry> & {
  /** Stands after the levels. */
  tools?: ReactNode;
  /** Draws a line in place of the plain one. It gets the plain one. */
  row?: (entry: Entry, plain: ReactNode) => ReactNode;
  foot?: ReactNode;
  box?: Ref<HTMLDivElement>;
  onBoxScroll?: (event: UIEvent<HTMLDivElement>) => void;
  live?: boolean;
}) {
  const looks = { accent, theme, motion, corners };
  const [shown, setShown] = useState<readonly LogLevel[]>(defaultLevels ?? levels);
  const [words, setWords] = useState("");
  const wanted = words.trim().toLowerCase();
  const clock = useMemo(
    () =>
      new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        fractionalSecondDigits: 3,
        timeZone,
      }),
    [timeZone],
  );
  const day = useMemo(() => new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone }), [timeZone]);
  const found = entries.filter(
    ({ text, source }) => !wanted || `${source ?? ""} ${text}`.toLowerCase().includes(wanted),
  );
  const list = found.filter(({ level = "info" }) => shown.includes(level) || !levels.includes(level));
  const mark = (text: string) => {
    const at = wanted ? text.toLowerCase().indexOf(wanted) : -1;
    return at < 0 ? (
      text
    ) : (
      <>
        {text.slice(0, at)}
        <mark className="rounded-[0.1875rem] bg-(--btn-on-soft) text-(--btn-text)">
          {text.slice(at, at + wanted.length)}
        </mark>
        {text.slice(at + wanted.length)}
      </>
    );
  };
  return (
    <section
      aria-label={label}
      {...props}
      {...dress(
        { ...looks, className, style },
        panel,
        "@container flex w-full min-w-0 flex-col overflow-clip text-start [--fill:var(--btn-well)]",
      )}
    >
      {!hideFilters && (
        <div className="flex flex-wrap items-center gap-2 border-b border-(--btn-line) p-2">
          <Input
            {...looks}
            type="search"
            size="small"
            aria-label={`Search ${label.toLowerCase()}`}
            placeholder="Search"
            icon={<SearchIcon />}
            clearable
            value={words}
            onValueChange={setWords}
            className="min-w-40 flex-1"
          />
          <div role="group" aria-label="Levels" className="flex gap-1">
            {levels.map((level) => {
              const on = shown.includes(level);
              return (
                <button
                  key={level}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setShown(on ? shown.filter((each) => each !== level) : [...shown, level])}
                  className={cn(
                    "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[min(0.5rem,var(--btn-corner))] border px-2.5 font-mono text-[0.75rem] transition-colors duration-150",
                    on
                      ? "border-(--btn-line) bg-(--btn-soft)"
                      : "border-transparent text-(--btn-muted) line-through decoration-(--btn-faint) hover:bg-(--btn-soft)",
                    lineInside,
                  )}
                >
                  <span className={on ? tones[level] : undefined}>{level}</span>
                  <span className="text-(--btn-muted) tabular-nums">
                    {found.filter((entry) => (entry.level ?? "info") === level).length}
                  </span>
                </button>
              );
            })}
          </div>
          {tools}
        </div>
      )}
      <div
        ref={box}
        role={live ? "log" : "region"}
        aria-label={`${label}, ${list.length} ${list.length === 1 ? "line" : "lines"}`}
        tabIndex={0}
        onScroll={onBoxScroll}
        className={cn(
          "min-h-0 overflow-auto py-1.5 font-mono text-[0.75rem] leading-5 tracking-normal [scrollbar-width:thin]",
          lineInside,
        )}
        style={{ maxHeight }}
      >
        {list.length === 0 ? (
          <p className="px-4 py-6 text-center font-sans text-sm text-(--btn-muted)">
            {entries.length === 0 ? empty : "No line fits these filters"}
          </p>
        ) : (
          <ol ref={onScreen} className="kazi-list m-0 list-none p-0">
            {list.map((entry) => {
              const date = new Date(entry.time);
              const plain = (
                <>
                  <time
                    dateTime={date.toISOString()}
                    title={`${day.format(date)}, ${clock.format(date)} ${timeZone}`}
                    className="shrink-0 text-(--btn-muted) tabular-nums"
                  >
                    {clock.format(date)}
                  </time>
                  <span className={cn("w-[5ch] shrink-0", tones[entry.level ?? "info"])}>{entry.level ?? "info"}</span>
                  <span className="min-w-0 basis-full wrap-anywhere whitespace-pre-wrap @lg:flex-1 @lg:basis-0">
                    {entry.source && <span className="text-(--btn-muted)">{mark(entry.source)} </span>}
                    {mark(entry.text)}
                  </span>
                </>
              );
              return (
                <li key={entry.id} className="[contain-intrinsic-size:auto_1.5rem] [content-visibility:auto]">
                  {row?.(entry, plain) ?? (
                    <div className="flex flex-wrap gap-x-3 px-4 py-0.5 hover:bg-(--btn-soft)">{plain}</div>
                  )}
                </li>
              );
            })}
          </ol>
        )}
      </div>
      {foot ?? (
        <p className={cn("border-t border-(--btn-line) px-4 py-2 text-(--btn-muted)", fact, "text-[0.75rem]")}>
          {list.length === entries.length
            ? `${entries.length} ${entries.length === 1 ? "line" : "lines"}`
            : `${list.length} of ${entries.length} lines`}{" "}
          · {timeZone}
        </p>
      )}
    </section>
  );
}
