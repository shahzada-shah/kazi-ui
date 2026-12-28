"use client";

import { onScreen } from "@/lib/on-screen";
import {
  type CSSProperties,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { useToday } from "@/hooks/use-today";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import {
  addDays,
  countDays,
  dateOf,
  firstWeekday,
  formatDay,
  monthEnd,
  monthStart,
  sayDay,
  saySpan,
  weekday,
  weekStartOf,
} from "../calendar-dates";
import { hueOf, fact, lineInside } from "./button-parts";
import { dress, panel } from "./dress";

export type GanttTask = {
  id: string;
  title: string;
  /** Its first day, such as `"2026-06-01"`. */
  start: string;
  /** Its last day. Left out, it is one moment, drawn as a small diamond. */
  end?: string;
  /** How much of it is done, from 0 to 100. */
  done?: number;
  /** A few words after its name for screen readers, and on the bar. */
  detail?: string;
  /** The ones that have to be done first, by their id. */
  after?: readonly string[];
};
export type GanttBaseProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** The tasks, each on a row of its own. */
    tasks?: readonly GanttTask[];
    /** How wide a day is: wide enough for its number, for its week, or for its month. */
    scale?: "day" | "week" | "month";
    /** The first day it shows. Left out, it starts a little before the first task. */
    from?: string;
    /** The last day it shows. */
    to?: string;
    /** What it is, for screen readers. */
    label?: string;
    /** What stands over the names. */
    heading?: ReactNode;
    /** The one that is picked. */
    selected?: string | null;
    /** Runs when a task is pressed. */
    onTaskPress?: (task: GanttTask) => void;
    /** Leaves out the line at today. */
    hideToday?: boolean;
    /** What it says without tasks. */
    empty?: ReactNode;
    /** The language of the dates. */
    locale?: string;
  };

const NONE: readonly GanttTask[] = [];
const widths = { day: 2, week: 0.875, month: 0.3125 };
/** How high a row is, in rem. */
export const ROW = 2.75;
export const endOf = ({ start, end }: GanttTask) => end ?? start;

export type GanttPlan = {
  days: number;
  /** Where a day starts, from 0 to 1. */ at: (day: string) => number;
  tasks: readonly GanttTask[];
};
export type GanttParts = {
  /** Lies over the rows. */
  over?: (plan: GanttPlan) => ReactNode;
  /** Adds to a bar. */
  bar?: (task: GanttTask, days: number) => ComponentProps<"span">;
  /** Hears a key on a task first. It says yes when it took it. */
  onKey?: (event: KeyboardEvent, task: GanttTask) => boolean;
  help?: string;
};

export function GanttBase({
  tasks = NONE,
  scale = "day",
  from,
  to,
  label = "Schedule",
  heading = "Task",
  selected,
  onTaskPress,
  hideToday = false,
  empty = "Nothing planned yet",
  locale = "en-US",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  parts,
  ...props
}: GanttBaseProps & { parts?: GanttParts }) {
  const id = useId();
  const today = useToday();
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(0);
  const [cursor, setCursor] = useState<string | null>(null);
  const [said, setSaid] = useState("");
  const week = firstWeekday(locale);
  const earliest = from ?? tasks.map(({ start }) => start).sort()[0] ?? today;
  const latest = to ?? tasks.map(endOf).sort().at(-1) ?? today;
  const frame = dress(
    { accent, theme, motion, corners, className, style },
    panel,
    "relative w-full min-w-0 overflow-clip text-start text-sm",
  );
  if (!tasks.length || !earliest || !latest)
    return (
      <div {...props} {...frame}>
        <p className="grid min-h-28 place-items-center px-4 text-center text-(--btn-muted)">{empty}</p>
      </div>
    );

  const begin = from ?? (scale === "month" ? monthStart(earliest) : weekStartOf(addDays(earliest, -1), week));
  const finish = to ?? (scale === "month" ? monthEnd(latest) : addDays(weekStartOf(addDays(latest, 1), week), 6));
  const days = Math.max(1, Math.min(1500, countDays(begin, finish)));
  const at = (day: string) => (countDays(begin, day) - 1) / days;
  const part = (day: string) => `${at(day) * 100}%`;
  const all = Array.from({ length: days }, (_, index) => addDays(begin, index));
  // Two rows of dates: the larger ones above, and the smaller ones they hold.
  const cut = (next: (day: string) => string) => {
    const pieces: { day: string; days: number }[] = [];
    for (let day = begin; day <= finish && pieces.length < days;) {
      const last = [next(day), finish].sort()[0];
      pieces.push({ day, days: countDays(day, last) });
      day = addDays(last, 1);
    }
    return pieces;
  };
  const months = cut(monthEnd);
  const small =
    scale === "day"
      ? all.map((day) => ({ day, days: 1 }))
      : scale === "week"
        ? cut((day) => addDays(weekStartOf(day, week), 6))
        : [];
  const wide = { width: `${days * widths[scale]}rem`, minWidth: "100%" };
  const rest = (day: string) => weekday(day) % 6 === 0;
  const on = (day: string) => tasks.filter((task) => task.start <= day && endOf(task) >= day);

  const look = (day: string) => {
    const next = [begin, day, finish].sort()[1];
    setCursor(next);
    const busy = on(next);
    setSaid(`${sayDay(next, locale)}: ${busy.length ? busy.map(({ title }) => title).join(", ") : "nothing"}`);
    const area = box.current;
    if (!area) return;
    const names = area.querySelector<HTMLElement>("[data-names]")?.offsetWidth ?? 0;
    const [spot, room] = [at(next) * (area.scrollWidth - names), area.clientWidth - names];
    const way = getComputedStyle(area).direction === "rtl" ? -1 : 1;
    const gone = Math.abs(area.scrollLeft);
    if (spot < gone + 24 || spot > gone + room - 48) area.scrollLeft = way * Math.max(0, spot - room / 2);
  };
  const keys = (event: KeyboardEvent<HTMLElement>, task: GanttTask, index: number) => {
    if (parts?.onKey?.(event, task)) return;
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    const to = { ArrowUp: index - 1, ArrowDown: index + 1, Home: 0, End: tasks.length - 1 }[event.key];
    const side = getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1;
    const by = { ArrowLeft: -side, ArrowRight: side, PageUp: -7, PageDown: 7 }[event.key];
    if (to !== undefined) {
      const next = Math.max(0, Math.min(tasks.length - 1, to));
      setNear(next);
      document.getElementById(`${id}-${next}`)?.focus();
    } else if (by) look(cursor ? addDays(cursor, by) : task.start);
    else if (event.key.toLowerCase() === "t" && today) look(today);
    else return;
    event.preventDefault();
  };
  const plan: GanttPlan = { days, at, tasks };
  return (
    <div {...props} {...frame}>
      <div
        ref={box}
        role="group"
        aria-label={label}
        aria-describedby={`${id}-help`}
        className="overflow-x-auto overscroll-x-contain [contain:inline-size] [scrollbar-width:thin]"
      >
        <div className="grid w-max min-w-full grid-cols-[8.5rem_minmax(0,1fr)] sm:grid-cols-[12rem_minmax(0,1fr)]">
          <div
            aria-hidden
            data-names=""
            className="sticky start-0 z-4 flex items-end border-e border-b border-(--btn-line) bg-(--btn-panel) px-4 pb-1.5 text-[0.8125rem] text-(--btn-muted)"
          >
            {heading}
          </div>
          <div aria-hidden className="border-b border-(--btn-line)" style={wide}>
            <div className="flex h-7">
              {months.map(({ day, days: many }, index) => (
                <span
                  key={day}
                  className={cn(
                    "min-w-0 overflow-hidden border-(--btn-line) px-2 pt-1.5 text-[0.8125rem] font-medium whitespace-nowrap",
                    index > 0 && "border-s",
                  )}
                  style={{ width: `${(many / days) * 100}%` }}
                >
                  {many * widths[scale] >= 3.5 &&
                    formatDay(day, locale, {
                      month: scale === "month" ? "short" : "long",
                      ...(index === 0 || day.slice(5, 7) === "01" ? { year: "numeric" } : {}),
                    })}
                </span>
              ))}
            </div>
            {small.length > 0 && (
              <div className="flex h-6 items-center">
                {small.map(({ day, days: many }) => (
                  <span
                    key={day}
                    className={cn(
                      "min-w-0 overflow-hidden text-(--btn-muted)",
                      fact,
                      scale === "day" ? "text-center" : "px-2",
                      day === today && !hideToday && scale === "day" && "font-medium text-(--btn-tone)",
                    )}
                    style={{ width: `${(many / days) * 100}%` }}
                  >
                    {dateOf(day)}
                  </span>
                ))}
              </div>
            )}
          </div>
          <div className="relative col-span-full grid grid-cols-subgrid">
            {/* What lies behind all rows: the days off, the months, today, and the day the keyboard is at. */}
            <div aria-hidden className="pointer-events-none absolute inset-y-0 end-0 start-34 sm:start-48">
              {scale !== "month" &&
                all.map(
                  (day) =>
                    rest(day) && (
                      <span
                        key={day}
                        className="absolute inset-y-0 bg-(--btn-soft) opacity-50"
                        style={{ insetInlineStart: part(day), width: `${100 / days}%` }}
                      />
                    ),
                )}
              {months.slice(1).map(({ day }) => (
                <span
                  key={day}
                  className="absolute inset-y-0 w-px bg-(--btn-line)"
                  style={{ insetInlineStart: part(day) }}
                />
              ))}
            </div>
            <ul ref={onScreen} role="list" className="kazi-list col-span-full m-0 grid list-none grid-cols-subgrid p-0">
              {tasks.map((task, index) => {
                const last = endOf(task);
                const [left, right] = [Math.max(0, at(task.start)), Math.min(1, at(addDays(last, 1)))];
                const added = parts?.bar?.(task, days);
                const done = task.done === undefined ? undefined : Math.max(0, Math.min(100, task.done));
                const when = task.end
                  ? saySpan({ from: task.start, to: task.end }, locale, false)
                  : sayDay(task.start, locale, false);
                return (
                  <li
                    key={task.id}
                    className="col-span-full grid grid-cols-subgrid not-first:border-t not-first:border-(--btn-line)"
                    style={{ height: `${ROW}rem` }}
                  >
                    <button
                      type="button"
                      id={`${id}-${index}`}
                      data-task={task.id}
                      tabIndex={index === Math.min(near, tasks.length - 1) ? 0 : -1}
                      aria-current={selected === task.id || undefined}
                      aria-describedby={parts?.help}
                      onFocus={() => setNear(index)}
                      onBlur={() => setCursor(null)}
                      onClick={() => onTaskPress?.(task)}
                      onKeyDown={(event) => keys(event, task, index)}
                      className={cn(
                        "sticky start-0 z-3 min-w-0 border-e border-(--btn-line) bg-(--btn-panel) px-4 text-start transition-colors duration-150",
                        onTaskPress ? "cursor-pointer hover:bg-(--btn-shell)" : "cursor-default",
                        selected === task.id && "bg-(--btn-shell)",
                        lineInside,
                      )}
                    >
                      <span className="block truncate font-medium">{task.title}</span>
                      <span className={cn("block truncate text-(--btn-muted)", fact)}>{when}</span>
                      <span className="sr-only">
                        {[done !== undefined && `${done}% done`, task.detail].filter(Boolean).join(", ")}
                      </span>
                    </button>
                    <div className="relative" style={wide}>
                      {right > 0 &&
                        left < 1 &&
                        (task.end ? (
                          <span
                            {...added}
                            aria-hidden
                            onClick={() => onTaskPress?.(task)}
                            className={cn(
                              "absolute top-1/2 z-1 flex h-6 -translate-y-1/2 items-center kazi-grow-x rounded-[min(0.375rem,var(--btn-corner))] border border-[color-mix(in_oklab,var(--own)_45%,var(--btn-panel))] bg-(--btn-panel)",
                              onTaskPress && "cursor-pointer",
                              added?.className,
                            )}
                            style={
                              {
                                insetInlineStart: `calc(${left * 100}% + 1px)`,
                                width: `calc(${(right - left) * 100}% - 2px)`,
                                "--own": hueOf(task.id),
                                ...added?.style,
                              } as CSSProperties
                            }
                          >
                            <span
                              className={cn(
                                "absolute inset-y-0 start-0 rounded-[inherit]",
                                done === undefined
                                  ? "w-full bg-[color-mix(in_oklab,var(--own)_16%,transparent)]"
                                  : "bg-[color-mix(in_oklab,var(--own)_30%,transparent)]",
                              )}
                              style={done === undefined ? undefined : { width: `${done}%` }}
                            />
                            {task.detail && (
                              <span className="pointer-events-none relative min-w-0 truncate px-2 text-[0.75rem]">
                                {task.detail}
                              </span>
                            )}
                            {added?.children}
                          </span>
                        ) : (
                          <span
                            aria-hidden
                            onClick={() => onTaskPress?.(task)}
                            className={cn(
                              "absolute top-1/2 z-1 size-3 -translate-x-1/2 -translate-y-1/2 rotate-45 rounded-[2px] bg-(--btn-live) rtl:translate-x-1/2",
                              onTaskPress && "cursor-pointer",
                            )}
                            style={{ insetInlineStart: `${(left + 0.5 / days) * 100}%` }}
                          />
                        ))}
                    </div>
                  </li>
                );
              })}
            </ul>
            <div aria-hidden className="pointer-events-none absolute inset-y-0 end-0 start-34 z-2 sm:start-48">
              {parts?.over?.(plan)}
              {!hideToday && today >= begin && today <= finish && (
                <span
                  data-today=""
                  className="absolute inset-y-0 w-px bg-(--btn-live)"
                  style={{ insetInlineStart: `${(at(today) + 0.5 / days) * 100}%` }}
                >
                  <span className="absolute -start-[2.5px] top-0 size-1.5 rounded-full bg-(--btn-live)" />
                </span>
              )}
              {cursor && (
                <span
                  data-cursor=""
                  className="absolute inset-y-0 border-x border-dashed border-(--btn-muted)"
                  style={{ insetInlineStart: part(cursor), width: `${100 / days}%` }}
                />
              )}
            </div>
          </div>
        </div>
      </div>
      <span id={`${id}-help`} hidden>
        Up and down go through the tasks. Left and right go through the days.
      </span>
      <span role="status" className="sr-only">
        {said}
      </span>
    </div>
  );
}
