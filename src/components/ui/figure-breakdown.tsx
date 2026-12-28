"use client";

import { onScreen } from "@/lib/on-screen";
import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { lineInside, useStill } from "./parts/button-parts";
import { dress, panel } from "./parts/dress";
import { Reveal } from "./parts/reveal";
import { ChevronDownIcon } from "./parts/signs";

export type BreakdownFigure = {
  /** What it is called. */
  label: string;
  /** How it is written, such as `71%`. */
  value: ReactNode;
  /** A line that says what it means or where it comes from. */
  note?: ReactNode;
  /** What it is worked out from. */
  parts?: readonly BreakdownFigure[];
  /** What stands between its parts. */
  sign?: "×" | "+" | "−" | "÷";
  /** It is not what it should be. */
  off?: boolean;
};
export type FigureBreakdownProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** The figure, and what it is worked out from. */
    figure?: BreakdownFigure;
    /** Shows its parts from the start. */
    defaultOpen?: boolean;
  };

const NOTHING: BreakdownFigure = { label: "Figure", value: "–" };
const signs = { "×": "times", "+": "plus", "−": "minus", "÷": "divided by" };

/** The parts of a figure side by side, and under them the parts of the one that is open. */
function Parts({ figure, still }: { figure: BreakdownFigure; still: boolean }) {
  const id = useId();
  const [open, setOpen] = useState<number | null>(null);
  const parts = figure.parts ?? [];
  const shown = open === null ? undefined : parts[open];
  // It keeps the last one while it folds away.
  const [last, setLast] = useState(shown);
  if (shown && shown !== last) setLast(shown);
  return (
    <div className="border-t border-(--btn-line) px-4 py-3">
      <ul
        ref={onScreen}
        role="list"
        aria-label={`${figure.label} is`}
        className="kazi-list m-0 flex list-none flex-wrap items-stretch gap-y-1 p-0"
      >
        {parts.map((part, index) => {
          const inside = (
            <>
              <span className="flex items-center gap-1 text-[0.8125rem] text-(--btn-muted)">
                <span className="truncate">{part.label}</span>
                {part.parts && (
                  <ChevronDownIcon
                    aria-hidden
                    className={cn(
                      "size-3.5 shrink-0",
                      !still && "transition-[rotate] duration-200",
                      open === index && "rotate-180",
                    )}
                  />
                )}
              </span>
              <span
                className={cn(
                  "block text-lg leading-tight font-medium tracking-[-0.02em] tabular-nums",
                  part.off && "text-(--btn-red)",
                )}
              >
                {part.value}
                {part.off && (
                  <span className="ms-1.5 align-middle text-[0.8125rem] font-normal tracking-normal">off</span>
                )}
              </span>
              {part.note && <span className="block text-xs text-pretty text-(--btn-muted)">{part.note}</span>}
            </>
          );
          const shape = "block min-w-0 rounded-[min(0.5rem,var(--btn-corner))] px-2.5 py-1.5 text-start";
          return (
            <li key={part.label} className="flex max-w-full min-w-0 items-center">
              {index > 0 && (
                <span className="px-1.5 text-(--btn-muted)">
                  <span aria-hidden>{figure.sign ?? "+"}</span>
                  <span className="sr-only">{signs[figure.sign ?? "+"]} </span>
                </span>
              )}
              {part.parts ? (
                <button
                  type="button"
                  aria-expanded={open === index}
                  aria-controls={id}
                  onClick={() => setOpen(open === index ? null : index)}
                  className={cn(
                    shape,
                    "cursor-default transition-colors duration-150 hover:bg-(--btn-soft)",
                    open === index && "bg-(--btn-soft)",
                    lineInside,
                  )}
                >
                  {inside}
                </button>
              ) : (
                <div className={shape}>{inside}</div>
              )}
            </li>
          );
        })}
      </ul>
      <Reveal id={id} open={open !== null} still={still}>
        <div className="overflow-hidden">
          {last?.parts && (
            <div className="mt-2 rounded-[min(0.625rem,var(--btn-corner))] border border-(--btn-line)">
              <p className="px-4 pt-2.5 pb-2 text-[0.8125rem] text-(--btn-muted)">{last.label} is</p>
              <Parts key={last.label} figure={last} still={still} />
            </div>
          )}
        </div>
      </Reveal>
    </div>
  );
}

export function FigureBreakdown({
  figure = NOTHING,
  defaultOpen = false,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: FigureBreakdownProps) {
  const id = useId();
  const still = useStill(motion);
  const [open, setOpen] = useState(defaultOpen);
  const has = Boolean(figure.parts?.length);
  const top = (
    <>
      <span className="min-w-0 flex-1">
        <span className="block text-[0.8125rem] text-(--btn-muted)">{figure.label}</span>
        <span
          className={cn(
            "block text-3xl leading-tight font-medium tracking-[-0.03em] tabular-nums",
            figure.off && "text-(--btn-red)",
          )}
        >
          {figure.value}
        </span>
        {figure.note && (
          <span className="mt-0.5 block text-[0.8125rem] text-pretty text-(--btn-muted)">{figure.note}</span>
        )}
      </span>
      {has && (
        <span className="flex items-center gap-1 self-start text-[0.8125rem] text-(--btn-muted)">
          How
          <ChevronDownIcon
            aria-hidden
            className={cn("size-4", !still && "transition-[rotate] duration-200", open && "rotate-180")}
          />
        </span>
      )}
    </>
  );
  return (
    <div
      {...props}
      {...dress({ accent, theme, motion, corners, className, style }, panel, "w-full min-w-0 text-start text-sm")}
    >
      {has ? (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
          className={cn("flex w-full cursor-default gap-4 rounded-[inherit] px-4 py-3.5 text-start", lineInside)}
        >
          {top}
        </button>
      ) : (
        <div className="flex gap-4 px-4 py-3.5">{top}</div>
      )}
      {has && (
        <Reveal id={id} open={open} still={still}>
          <div className="overflow-hidden">
            <Parts figure={figure} still={still} />
          </div>
        </Reveal>
      )}
    </div>
  );
}
