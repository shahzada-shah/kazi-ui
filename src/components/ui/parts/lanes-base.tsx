"use client";

import { onScreen } from "@/lib/on-screen";
import { useId, useRef, useState, type ComponentProps, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { fact, lineInside } from "./button-parts";
import { dress, panel } from "./dress";
import { StateMark, type RunState } from "./state-mark";

export type AgentLane = {
  id: string;
  name: string;
  /** A quieter line under it, such as what it does. */ detail?: string;
  icon?: ReactNode;
};
export type AgentSpan = {
  id: string;
  /** Whose lane it is in. */
  agent: string;
  /** What it did. */
  name: string;
  /** When it began, in milliseconds after the start. */
  start: number;
  /** When it ended. Left out, it still runs. */
  end?: number;
  /** How it stands. Left out, it is done once it has an end. */
  state?: RunState;
};
/** One agent gives something to another. */
export type AgentHandoff = {
  from: string;
  to: string;
  at: number;
  /** What it gives, such as `Sources`. */ label?: string;
};
export type LanesBaseProps<Span extends AgentSpan = AgentSpan> = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** The agents, one lane each. */
    agents?: readonly AgentLane[];
    /** What they did, and when. */
    spans?: readonly Span[];
    /** Where one gave something to another. */
    handoffs?: readonly AgentHandoff[];
    /** How far the run is, in milliseconds. A line marks it, and what still runs ends there. */
    now?: number;
    /** What it is, for screen readers. */
    label?: string;
    /** Writes a time. */
    format?: (milliseconds: number) => string;
    /** A panel with a line around it, or only the lanes. */
    variant?: "card" | "plain";
    /** What it says before the first one. */
    empty?: ReactNode;
  };

const words: Record<RunState, string> = { done: "done", current: "at work", waiting: "waiting", failed: "failed" };
const looksOf: Record<RunState, string> = {
  done: "border-transparent bg-(--btn-live-solid) text-(--btn-live-on) [--on:var(--btn-live-on)]",
  current: "border-(--btn-live) bg-(--btn-panel) text-(--btn-text)",
  waiting: "border-dashed border-(--btn-faint) bg-(--btn-panel) text-(--btn-muted)",
  failed: "border-(--btn-red) bg-(--btn-panel) text-(--btn-red)",
};
const write = (time: number) =>
  time === 0
    ? "0"
    : time < 1000
      ? `${Math.round(time)} ms`
      : time < 60000
        ? `${Number((time / 1000).toFixed(1))} s`
        : `${Math.floor(time / 60000)}:${String(Math.floor((time % 60000) / 1000)).padStart(2, "0")}`;
const NONE: readonly never[] = [];
const LANE = 48;

export type LanesParts<Span> = {
  /** How many times wider than the room there is. */
  scale?: number;
  /** Over the lanes. */
  head?: ReactNode;
  /** Runs when a span is pressed. */
  onOpen?: (span: Span) => void;
  /** Which one is open. */
  open?: string | null;
};

export function LanesBase<Span extends AgentSpan>({
  agents = NONE,
  spans = NONE,
  handoffs = NONE,
  now,
  label = "What each agent did",
  format = write,
  variant = "card",
  empty = "Nothing has run yet",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  parts,
  ...props
}: LanesBaseProps<Span> & { parts?: LanesParts<Span> }) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState<string | null>(null);
  const [seen, setSeen] = useState(false);
  const last = Math.max(1, now ?? 0, ...spans.map(({ start, end = 0 }) => Math.max(start, end)));
  const endOf = (span: Span) => span.end ?? Math.max(now ?? last, span.start);
  const stateOf = (span: Span): RunState => span.state ?? (span.end === undefined ? "current" : "done");
  // A round step that fits about four times, and more often when it is wider.
  const rough = last / (4 * (parts?.scale ?? 1));
  const size = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 5, 10].map((each) => each * size).find((each) => each >= rough) ?? last;
  const marks = Array.from({ length: Math.floor(last / step) + 1 }, (_, index) => index * step).filter(
    (time) => time <= last * 0.94,
  );
  const place = (time: number) => `${Math.round((time / last) * 1e4) / 100}%`;
  const lanes = agents.map((agent) => ({
    agent,
    own: spans.filter((span) => span.agent === agent.id).sort((a, b) => a.start - b.start),
  }));
  const order = lanes.flatMap(({ own }) => own);
  const reached = order.find((span) => span.id === at) ?? order[0];
  const shown = seen ? order.find((span) => span.id === at) : undefined;
  const go = (span: Span | undefined) => {
    if (!span) return;
    setAt(span.id);
    document.getElementById(`${id}-${span.id}`)?.focus();
  };
  const keys = (event: KeyboardEvent, span: Span, lane: number) => {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    const { own } = lanes[lane];
    const spot = own.indexOf(span);
    const middle = (span.start + endOf(span)) / 2;
    /** The one in the next lane with something in it that is closest in time. */
    const beside = (way: 1 | -1) => {
      let next = lane + way;
      while (lanes[next]?.own.length === 0) next += way;
      const far = (each: Span) => Math.max(each.start - middle, middle - endOf(each), 0);
      return lanes[next] && [...lanes[next].own].sort((a, b) => far(a) - far(b))[0];
    };
    const act = {
      ArrowLeft: () => own[spot - 1],
      ArrowRight: () => own[spot + 1],
      ArrowUp: () => beside(-1),
      ArrowDown: () => beside(1),
      Home: () => own[0],
      End: () => own.at(-1),
    }[event.key];
    if (!act) return;
    event.preventDefault();
    go(act());
  };
  return (
    <div
      role="group"
      aria-label={label}
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        variant === "card" && panel,
        "w-full min-w-0 overflow-clip text-start text-sm",
      )}
    >
      {parts?.head}
      {agents.length === 0 ? (
        <p className="px-4 py-10 text-center text-(--btn-muted)">{empty}</p>
      ) : (
        <div className="flex" dir="ltr">
          <ul
            ref={onScreen}
            role="list"
            aria-hidden
            className="kazi-list m-0 w-28 shrink-0 list-none border-e border-(--btn-line) p-0 pt-8 @container sm:w-36"
          >
            {agents.map(({ id: own, name, detail, icon }) => (
              <li
                key={own}
                className="flex items-center gap-2 border-t border-(--btn-line) px-3 leading-snug"
                style={{ height: LANE }}
              >
                {icon && <span className="flex shrink-0 text-(--btn-muted) [&_svg]:size-4">{icon}</span>}
                <span className="min-w-0">
                  <span className="block truncate font-medium">{name}</span>
                  {detail && <span className="block truncate text-[0.75rem] text-(--btn-muted)">{detail}</span>}
                </span>
              </li>
            ))}
          </ul>
          <div
            ref={box}
            data-scroll=""
            className="min-w-0 flex-1 overflow-x-auto overscroll-x-contain [scrollbar-width:thin]"
          >
            <div className="relative" style={{ width: `${(parts?.scale ?? 1) * 100}%`, minWidth: "20rem" }}>
              <div aria-hidden className="relative h-8">
                {marks.map((time) => (
                  <span
                    key={time}
                    className={cn(
                      "absolute top-2 ps-1.5 text-[0.75rem] whitespace-nowrap text-(--btn-muted)",
                      fact,
                      "text-[0.75rem]",
                    )}
                    style={{ left: place(time) }}
                  >
                    {format(time)}
                  </span>
                ))}
              </div>
              {marks.map((time) => (
                <span
                  key={time}
                  aria-hidden
                  className="absolute inset-y-0 w-px bg-(--look-grid,var(--btn-line)) opacity-60"
                  style={{ left: place(time) }}
                />
              ))}
              {lanes.map(({ agent, own }, lane) => (
                <ul
                  ref={onScreen}
                  key={agent.id}
                  role="list"
                  aria-label={agent.name}
                  className="kazi-list relative m-0 list-none border-t border-(--btn-line) p-0"
                  style={{ height: LANE }}
                >
                  {own.map((span) => {
                    const state = stateOf(span);
                    const end = endOf(span);
                    return (
                      <li
                        key={span.id}
                        className="absolute inset-y-2.5 min-w-2"
                        style={{ left: place(span.start), width: `calc(${place(end - span.start)} - 2px)` }}
                      >
                        <button
                          type="button"
                          id={`${id}-${span.id}`}
                          tabIndex={span.id === reached?.id ? 0 : -1}
                          aria-label={`${span.name}, ${words[state]}, from ${format(span.start)}, took ${format(end - span.start)}`}
                          aria-expanded={parts?.onOpen ? parts.open === span.id : undefined}
                          onFocus={() => {
                            setAt(span.id);
                            setSeen(true);
                          }}
                          onPointerEnter={() => {
                            setAt(span.id);
                            setSeen(true);
                          }}
                          onClick={() => parts?.onOpen?.(span)}
                          onKeyDown={(event) => keys(event, span, lane)}
                          className={cn(
                            "block size-full truncate rounded-[min(0.375rem,var(--btn-corner))] border px-2 text-start text-[0.75rem] font-medium transition-opacity duration-150",
                            parts?.onOpen ? "cursor-pointer" : "cursor-default",
                            looksOf[state],
                            shown && shown.id !== span.id && "opacity-70",
                            lineInside,
                            state === "done" && "focus-visible:outline-(--on)",
                          )}
                        >
                          {span.name}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ))}
              {handoffs.map(({ from, to, at: time, label: gives }) => {
                const [a, b] = [
                  agents.findIndex((each) => each.id === from),
                  agents.findIndex((each) => each.id === to),
                ];
                if (a < 0 || b < 0 || a === b) return null;
                const [top, bottom] = [Math.min(a, b), Math.max(a, b)];
                return (
                  <span
                    key={`${from}-${to}-${time}`}
                    className="pointer-events-none absolute w-px bg-(--btn-muted)"
                    style={{ left: place(time), top: 33 + top * LANE + LANE / 2, height: (bottom - top) * LANE }}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "absolute left-1/2 size-1.5 -translate-x-1/2 rounded-full border border-(--btn-muted) bg-(--btn-panel)",
                        b > a ? "-top-0.75" : "-bottom-0.75",
                      )}
                    />
                    <span
                      aria-hidden
                      className={cn(
                        "absolute left-1/2 size-0 -translate-x-1/2 border-x-4 border-x-transparent",
                        b > a
                          ? "bottom-0 border-t-5 border-t-(--btn-muted)"
                          : "top-0 border-b-5 border-b-(--btn-muted)",
                      )}
                    />
                    <span className="sr-only">
                      {agents[a].name} hands {gives ?? "over"} to {agents[b].name} at {format(time)}
                    </span>
                  </span>
                );
              })}
              {now !== undefined && (
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-y-0 w-px bg-(--btn-live)"
                  style={{ left: `min(${place(now)}, 100% - 1px)` }}
                />
              )}
            </div>
          </div>
        </div>
      )}
      {agents.length > 0 && (
        <p
          aria-hidden
          className="flex min-h-10 items-center gap-2.5 border-t border-(--btn-line) px-3 py-2 text-[0.8125rem] text-(--btn-muted)"
        >
          {shown ? (
            <>
              <StateMark state={stateOf(shown)} />
              <span className="min-w-0 truncate">
                <span className="font-medium text-(--btn-text)">
                  {agents.find((agent) => agent.id === shown.agent)?.name}
                </span>{" "}
                {shown.name}
              </span>
              <span className={cn("ms-auto shrink-0", fact)}>
                {format(shown.start)} – {format(endOf(shown))}
              </span>
            </>
          ) : (
            `${spans.length} parts by ${agents.length} agents, ${format(last)} in all`
          )}
        </p>
      )}
    </div>
  );
}
