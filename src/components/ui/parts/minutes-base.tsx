"use client";

import { onScreen } from "@/lib/on-screen";
import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Checkbox } from "../checkbox";
import { fact, line } from "./button-parts";
import { dress, panel } from "./dress";

export type MeetingMoment = {
  id: string;
  /** When it was said, in seconds from the start. */
  at: number;
  text: string;
};
/** Something to keep, and the moment it was said. */
export type MeetingNote = { text: string; at?: number };
export type MeetingAction = MeetingNote & { id: string; /** Who does it. */ who?: string; done?: boolean };
export type MinutesBaseProps<Moment extends MeetingMoment = MeetingMoment> = Omit<
  ComponentProps<"section">,
  "title" | "children"
> &
  Look & {
    /** What the meeting was about. */
    title?: ReactNode;
    /** A line under it, such as the day and how long it took. */
    description?: ReactNode;
    /** What was said, in order. */
    transcript?: readonly Moment[];
    /** What it comes down to, in a few lines. */
    summary?: readonly (string | MeetingNote)[];
    /** What was decided. */
    decisions?: readonly (string | MeetingNote)[];
    /** What has to be done. */
    actions?: readonly MeetingAction[];
    /** Runs when something is ticked off. Without it, the list can only be read. */
    onActionChange?: (id: string, done: boolean) => void;
    /** Runs when someone goes to a moment, such as to play it. */
    onSeek?: (seconds: number) => void;
    /** How high the two sides are where they stand beside each other. */
    height?: string;
    /** The words over the parts. */
    labels?: Partial<typeof words>;
  };

const words = {
  summary: "Summary",
  decisions: "Decisions",
  actions: "To do",
  transcript: "What was said",
  go: "Go to",
  empty: "Nothing was written down",
};
const NONE: readonly never[] = [];
/** As a clock writes it, such as 4:05 or 1:04:05. */
const clock = (seconds: number) => {
  const whole = Math.max(0, Math.floor(seconds));
  const [hours, minutes, rest] = [
    Math.floor(whole / 3600),
    Math.floor(whole / 60) % 60,
    String(whole % 60).padStart(2, "0"),
  ];
  return hours ? `${hours}:${String(minutes).padStart(2, "0")}:${rest}` : `${minutes}:${rest}`;
};
const noteOf = (note: string | MeetingNote): MeetingNote => (typeof note === "string" ? { text: note } : note);

export type MinutesParts<Moment> = {
  /** Over what was said. */
  over?: ReactNode;
  /** Before the words, such as who said them. */
  who?: (moment: Moment, before: Moment | undefined) => ReactNode;
  /** Draws the words. */
  text?: (text: string) => ReactNode;
};

export function MinutesBase<Moment extends MeetingMoment>({
  title = "Meeting",
  description,
  transcript = NONE,
  summary = NONE,
  decisions = NONE,
  actions = NONE,
  onActionChange,
  onSeek,
  height = "26rem",
  labels,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  parts,
  ...props
}: MinutesBaseProps<Moment> & { parts?: MinutesParts<Moment> }) {
  const say = { ...words, ...labels };
  const id = useId();
  const looks = { accent, theme, motion, corners };
  const [near, setNear] = useState("");
  const [ticks, setTicks] = useState<ReadonlyMap<string, boolean>>(new Map());
  const go = (at: number) => {
    // The last thing that began before that moment.
    const moment = [...transcript].reverse().find((each) => each.at <= at) ?? transcript[0];
    onSeek?.(at);
    if (!moment) return;
    setNear(moment.id);
    const row = document.getElementById(`${id}-${moment.id}`);
    row?.focus({ preventScroll: true });
    const box = row?.closest<HTMLElement>("[data-said]");
    if (!row || !box) return;
    if (box.scrollHeight > box.clientHeight) box.scrollTop = row.offsetTop - box.clientHeight / 3;
    else row.scrollIntoView?.({ block: "nearest" });
  };
  const time = (at: number, what: string) => (
    <button
      type="button"
      aria-label={`${say.go} ${clock(at)}: ${what}`}
      onClick={() => go(at)}
      className={cn(
        "ms-2 inline-flex h-5 cursor-pointer items-center rounded-[min(0.3125rem,var(--btn-corner))] bg-(--btn-soft) px-1.5 align-[0.05em] text-[0.75rem] text-(--btn-muted) transition-colors duration-150 hover:bg-(--btn-soft-hover) hover:text-(--btn-text)",
        fact,
        line,
      )}
    >
      {clock(at)}
    </button>
  );
  const part = (name: string, children: ReactNode) => (
    <section className="grid gap-2.5">
      <h4 className="text-[0.8125rem] font-medium text-(--btn-muted)">{name}</h4>
      {children}
    </section>
  );
  const list = (notes: readonly (string | MeetingNote)[], marks: boolean) => (
    <ul ref={onScreen} role="list" className="kazi-list m-0 grid list-none gap-2 p-0">
      {notes.map(noteOf).map(({ text, at }, index) => (
        <li
          key={index}
          className={cn(
            "text-pretty",
            marks &&
              "relative ps-4 before:absolute before:start-0 before:top-[0.6em] before:h-px before:w-2 before:bg-(--btn-muted)",
          )}
        >
          {text}
          {at !== undefined && time(at, text)}
        </li>
      ))}
    </ul>
  );
  return (
    <section
      aria-labelledby={`${id}-name`}
      {...props}
      {...dress({ ...looks, className, style }, panel, "@container w-full min-w-0 overflow-clip text-start text-sm")}
    >
      <header className="grid gap-1 border-b border-(--btn-line) px-5 py-4">
        <h3 id={`${id}-name`} className="text-base font-semibold tracking-[-0.01em] text-pretty">
          {title}
        </h3>
        {description && <p className="text-[0.8125rem] text-(--btn-muted)">{description}</p>}
      </header>
      <div className="grid @2xl:h-(--high) @2xl:grid-cols-2" style={{ "--high": height } as React.CSSProperties}>
        <div className="grid min-h-0 content-start gap-6 overflow-y-auto px-5 py-5 leading-relaxed [scrollbar-width:thin]">
          {summary.length > 0 && part(say.summary, list(summary, false))}
          {decisions.length > 0 && part(say.decisions, list(decisions, true))}
          {actions.length > 0 &&
            part(
              say.actions,
              <ul ref={onScreen} role="list" className="kazi-list m-0 grid list-none gap-2.5 p-0">
                {actions.map(({ id: key, text, who, at, done = false }) => (
                  <li key={key} className="flex items-start gap-2.5">
                    <Checkbox
                      {...looks}
                      size="small"
                      className="mt-0.5 w-fit shrink-0"
                      aria-label={text}
                      disabled={!onActionChange}
                      checked={ticks.get(key) ?? done}
                      onCheckedChange={(on) => {
                        setTicks(new Map(ticks).set(key, on));
                        onActionChange?.(key, on);
                      }}
                    />
                    <span className="min-w-0 flex-1 text-pretty">
                      <span
                        className={cn(
                          (ticks.get(key) ?? done) && "text-(--btn-muted) line-through decoration-(--btn-faint)",
                        )}
                      >
                        {text}
                      </span>
                      {who && <span className="ms-2 text-(--btn-muted)">{who}</span>}
                      {at !== undefined && time(at, text)}
                    </span>
                  </li>
                ))}
              </ul>,
            )}
          {summary.length + decisions.length + actions.length === 0 && (
            <p className="py-8 text-center text-(--btn-muted)">{say.empty}</p>
          )}
        </div>
        <div className="flex min-h-0 min-w-0 flex-col border-t border-(--btn-line) bg-(--btn-well) @2xl:border-s @2xl:border-t-0">
          {parts?.over}
          <div
            data-said=""
            role="group"
            aria-label={say.transcript}
            tabIndex={0}
            className={cn(
              "relative max-h-96 min-h-0 flex-1 overflow-y-auto p-3 [scrollbar-width:thin] @2xl:max-h-none",
              line,
              "outline-offset-[-2px]",
            )}
          >
            <ol ref={onScreen} role="list" className="kazi-list m-0 list-none p-0">
              {transcript.map((moment, index) => (
                <li
                  key={moment.id}
                  id={`${id}-${moment.id}`}
                  tabIndex={-1}
                  data-near={near === moment.id || undefined}
                  className="flex gap-3 rounded-[min(0.5rem,var(--btn-corner))] px-2 py-1.5 leading-relaxed transition-colors duration-300 outline-none data-near:bg-(--btn-soft)"
                >
                  <time
                    dateTime={`PT${Math.floor(moment.at)}S`}
                    className={cn(
                      "w-[5ch] shrink-0 pt-px text-end text-[0.75rem] leading-[inherit] text-(--btn-muted)",
                      fact,
                    )}
                  >
                    {clock(moment.at)}
                  </time>
                  <div className="min-w-0 flex-1">
                    {parts?.who?.(moment, transcript[index - 1])}
                    <p className="text-pretty">{parts?.text?.(moment.text) ?? moment.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            {transcript.length === 0 && <p className="py-8 text-center text-(--btn-muted)">{say.empty}</p>}
          </div>
        </div>
      </div>
    </section>
  );
}
