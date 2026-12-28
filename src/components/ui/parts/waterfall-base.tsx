"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { fact } from "./button-parts";
import { dress, panel } from "./dress";

export type TraceSpan = {
  id: string;
  name: string;
  /** When it began, in milliseconds after the start. */
  start: number;
  /** How long it took, in milliseconds. */
  duration: number;
  /** What ran inside it. */
  children?: readonly TraceSpan[];
};

export type WaterfallBaseProps<Span extends TraceSpan = TraceSpan> = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** What ran, in order. */
    spans?: readonly Span[];
    /** What it is, for screen readers. */
    label?: string;
    /** Writes a time. */
    format?: (milliseconds: number) => string;
    /** What stands over the columns. */
    labels?: { name?: string; time?: string; duration?: string };
    /** A panel with a line around it, or only the rows. */
    variant?: "card" | "plain";
  };

/** One span, with how deep it is in the others. */
export type SpanRow<Span> = { span: Span; depth: number; inner: number };
const write = (time: number) => (time < 1000 ? `${Math.round(time)} ms` : `${(time / 1000).toFixed(2)} s`);
/** A round step that fits about four times. */
const stepOf = (all: number) => {
  const rough = all / 4 || 1;
  const size = 10 ** Math.floor(Math.log10(rough));
  return [1, 2, 5, 10].map((each) => each * size).find((each) => each >= rough)!;
};

export function WaterfallBase<Span extends TraceSpan>({
  spans,
  label = "Trace",
  format = write,
  labels,
  variant = "card",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  closed,
  lead,
  note,
  wrong,
  ...props
}: WaterfallBaseProps<Span> & {
  /** The ones that hide what is inside them. */
  closed?: readonly string[];
  /** Stands before a name. */
  lead?: (row: SpanRow<Span>) => ReactNode;
  /** Stands under a name. */
  note?: (span: Span) => ReactNode;
  /** It went wrong. */
  wrong?: (span: Span) => boolean;
}) {
  const rows: SpanRow<Span>[] = [];
  let end = 0;
  const walk = (list: readonly Span[], depth: number, shown: boolean) => {
    for (const span of list) {
      const inner = (span.children ?? []) as readonly Span[];
      if (shown) rows.push({ span, depth, inner: inner.length });
      end = Math.max(end, span.start + span.duration);
      walk(inner, depth + 1, shown && !closed?.includes(span.id));
    }
  };
  walk(spans ?? [], 0, true);
  const step = stepOf(end);
  const marks = Array.from({ length: Math.floor(end / step) + 1 }, (_, index) => index * step).filter(
    (at) => at <= end * 0.92,
  );
  const at = (time: number) => `${end ? (time / end) * 100 : 0}%`;
  const text = { name: "Name", time: "Time", duration: "Took", ...labels };
  return (
    <div
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "w-full min-w-0 overflow-clip text-start text-sm",
        variant === "card" && panel,
      )}
    >
      <div className="overflow-x-auto [contain:inline-size] [scrollbar-width:thin]">
        <table aria-label={label} className="w-full min-w-md table-fixed border-collapse">
          <thead>
            <tr className="h-9 border-b border-(--btn-line) text-[0.75rem] font-medium text-(--btn-muted)">
              <th scope="col" className="w-[38%] px-3 text-start font-medium">
                {text.name}
              </th>
              <th scope="col" className="px-0 text-start font-medium">
                <span className="sr-only">{text.time}</span>
                <span aria-hidden className="relative block h-4">
                  {marks.map((mark) => (
                    <span
                      key={mark}
                      className={cn("absolute top-0 whitespace-nowrap", fact, "text-[0.6875rem]")}
                      style={{ insetInlineStart: at(mark) }}
                    >
                      {format(mark)}
                    </span>
                  ))}
                </span>
              </th>
              <th scope="col" className="w-20 px-3 text-end font-medium">
                {text.duration}
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const { span, depth } = row;
              const bad = wrong?.(span);
              return (
                <tr
                  key={span.id}
                  className="h-9 transition-colors duration-150 not-first:border-t not-first:border-(--btn-line) hover:bg-(--btn-soft)"
                >
                  <th scope="row" className="px-3 text-start font-normal">
                    <span className="flex min-w-0 items-center gap-1.5" style={{ paddingInlineStart: `${depth}rem` }}>
                      {lead?.(row)}
                      <span className="min-w-0 py-1.5">
                        <span className={cn("block truncate", depth === 0 && "font-medium")} title={span.name}>
                          {depth > 0 && <span className="sr-only">Inside, {depth} deep: </span>}
                          {span.name}
                        </span>
                        {note?.(span)}
                      </span>
                    </span>
                  </th>
                  <td className="relative p-0">
                    <span className="sr-only">Starts at {format(span.start)}</span>
                    <span aria-hidden className="absolute inset-0 block">
                      {marks.map((mark) => (
                        <span
                          key={mark}
                          className="absolute inset-y-0 w-px bg-(--look-grid,var(--btn-line)) opacity-60"
                          style={{ insetInlineStart: at(mark) }}
                        />
                      ))}
                      <span
                        className={cn(
                          "absolute top-1/2 h-2.5 min-w-1 -translate-y-1/2 rounded-[min(0.1875rem,var(--btn-corner))]",
                          bad
                            ? "bg-(--btn-red)"
                            : depth === 0
                              ? "bg-(--btn-tone)"
                              : "bg-[color-mix(in_srgb,var(--btn-tone)_45%,var(--btn-panel))]",
                        )}
                        style={{ insetInlineStart: at(span.start), width: at(span.duration) }}
                      />
                    </span>
                  </td>
                  <td
                    className={cn("px-3 text-end whitespace-nowrap", bad ? "text-(--btn-red)" : "text-(--btn-muted)")}
                  >
                    <span className={fact}>{format(span.duration)}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
