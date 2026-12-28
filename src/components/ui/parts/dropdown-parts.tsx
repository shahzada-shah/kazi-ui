"use client";

import { useLayoutEffect, useRef, type CSSProperties } from "react";
import { cn } from "@/lib/cn";

/* The small things a dropdown is drawn with. */

/** Text that eases in when it changes, and holds still the first time. */
export function Swap({ text, still, className }: { text: string; still: boolean; className?: string }) {
  const element = useRef<HTMLSpanElement>(null);
  const last = useRef(text);
  useLayoutEffect(() => {
    if (last.current === text) return;
    last.current = text;
    if (!still)
      element.current?.animate(
        [
          { opacity: 0, filter: "blur(4px)", translate: "0 0.35em" },
          { opacity: 1, filter: "blur(0)", translate: "0" },
        ],
        { duration: 260, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
      );
  }, [text, still]);
  return (
    <span ref={element} className={className}>
      {text}
    </span>
  );
}

/** The letters someone typed stand out, and the rest steps back. Nothing gets wider. */
export function Matched({ text, at }: { text: string; at?: [number, number] }) {
  if (!at) return text;
  return (
    <span className="text-(--drop-muted)">
      {text.slice(0, at[0])}
      <span className="text-(--drop-text)">{text.slice(...at)}</span>
      {text.slice(at[1])}
    </span>
  );
}

export function Icon({ d, dots, className }: { d?: string; dots?: boolean; className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      {dots ? (
        [3.25, 8, 12.75].map((x) => <circle key={x} cx={x} cy="8" r="1.15" fill="currentColor" stroke="none" />)
      ) : (
        <path d={d} />
      )}
    </svg>
  );
}

export type Check = { kind: "draw" | "pop" | "fill" | "none"; time: number };

export const speeds = { slow: 520, normal: 300, fast: 160 };
const SOFT = "cubic-bezier(0.22, 1, 0.36, 1)";
const SPRING = "cubic-bezier(0.34, 1.9, 0.64, 1)";

/**
 * Changes some properties over time. Coming in takes the whole time, and going out about half.
 * They are transitions, so nothing plays when a list opens, and a quick change of mind turns around midway.
 */
const over = (properties: string[], { kind, time }: Check, on: boolean, delay = 0, easing = SOFT): CSSProperties =>
  kind === "none"
    ? { transition: "none" }
    : {
        transition: properties
          .map(
            (property) =>
              `${property} ${Math.round(on ? time : time * 0.55)}ms ${on ? easing : SOFT} ${Math.round(delay)}ms`,
          )
          .join(", "),
      };

/** A check that draws itself, or pops. */
export function Tick({
  on,
  check,
  delay = 0,
  className,
}: {
  on: boolean;
  check: Check;
  delay?: number;
  className?: string;
}) {
  const pop = check.kind === "pop";
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      <path
        d="m3.75 8.5 2.75 2.75 5.75-6.25"
        pathLength={1}
        strokeDasharray="1 2"
        style={{
          transformOrigin: "8px 8px",
          strokeDashoffset: on || pop ? 0 : 1,
          scale: on || !pop ? "1" : "0.3",
          opacity: on ? 1 : 0,
          ...over(pop ? ["scale", "opacity"] : ["stroke-dashoffset", "opacity"], check, on, delay, pop ? SPRING : SOFT),
        }}
      />
    </svg>
  );
}

/** Says that more than one can be picked. It gives a little under a press, and its fill comes just before its check. */
export function Box({ on, check, wait }: { on: boolean; check: Check; wait: number }) {
  const { kind, time } = check;
  const hidden: CSSProperties =
    kind === "fill" ? { clipPath: "circle(0% at 50% 50%)" } : { opacity: 0, scale: kind === "pop" ? "0.3" : "0.75" };
  const shown: CSSProperties = kind === "fill" ? { clipPath: "circle(75% at 50% 50%)" } : { opacity: 1, scale: "1" };
  return (
    <span
      aria-hidden
      className={cn(
        "relative grid size-4 shrink-0 place-items-center rounded-[min(0.3125rem,var(--drop-corner))] border border-(--drop-line-strong) text-(--drop-on)",
        kind !== "none" && "transition-[scale] duration-150 ease-out group-active/row:scale-88",
      )}
    >
      <span
        className="absolute -inset-px rounded-[inherit] bg-(--drop-solid)"
        style={{
          ...(on ? shown : hidden),
          ...over(
            kind === "fill" ? ["clip-path"] : ["scale", "opacity"],
            check,
            on,
            wait,
            kind === "pop" ? SPRING : SOFT,
          ),
        }}
      />
      <Tick
        on={on}
        check={check}
        delay={wait + (on ? time * (kind === "fill" ? 0.35 : 0.2) : 0)}
        className="relative size-3.5"
      />
    </span>
  );
}

/* ---------- Style ---------- */

export const isRightToLeft = (element: Element | null) =>
  Boolean(element && getComputedStyle(element).direction === "rtl");
export const iconBox =
  "flex shrink-0 items-center [&_img]:size-5 [&_img]:rounded-full [&_img]:object-cover [&_svg]:size-4";

// A finger needs a taller row than a mouse.
export const sizes = {
  small: "text-[0.8125rem] [--field:2rem] [--row:1.875rem] pointer-coarse:[--row:2.5rem]",
  medium: "text-sm [--field:2.5rem] [--row:2.25rem] pointer-coarse:[--row:2.75rem]",
  large: "text-base [--field:2.875rem] [--row:2.625rem] pointer-coarse:[--row:3rem]",
};

/**
 * Its colors, from the theme around it: Kazi UI's, one that follows shadcn/ui, or the browser's own.
 * With a theme of its own, it takes nothing from outside that may not suit it.
 */
export function colors(themed: boolean, accented: boolean) {
  const text = "var(--foreground, CanvasText)";
  const solid = themed ? "var(--primary-from, var(--foreground))" : "var(--primary-from, var(--primary, CanvasText))";
  const panel = themed ? "var(--surface)" : "var(--surface, var(--popover, var(--background, Canvas)))";
  const mix = (color: string, amount: number) => `color-mix(in srgb, ${color} ${amount}%, transparent)`;
  return {
    "--drop-text": text,
    "--drop-panel": panel,
    // A step lighter than what it opens over, which is how it stands out in the dark. White stays white.
    "--drop-float": `color-mix(in srgb, ${panel} 94%, white)`,
    "--drop-solid": solid,
    "--drop-on": themed && !accented ? "var(--surface)" : "var(--primary-foreground, Canvas)",
    "--drop-tone": "var(--tone, var(--drop-text))",
    "--drop-danger": "var(--danger, var(--destructive, light-dark(#c02a2a, #ff8080)))",
    "--drop-soft": mix(text, 76),
    "--drop-muted": mix(text, 60),
    "--drop-faint": mix(text, 36),
    "--drop-hover": mix(text, 7),
    "--drop-line": `var(--look-line, ${mix(text, 9)})`,
    "--drop-line-strong": `var(--look-line, ${mix(text, 18)})`,
    "--drop-corner": "var(--corner, 9999px)",
    "--drop-corner-field": "min(0.75rem, var(--corner, 9999px))",
    // The rows sit 5px inside the panel, so their corners run along with its own.
    "--drop-corner-out": "min(0.875rem, calc(var(--corner, 9999px) * 1.2))",
    "--drop-corner-row": "max(2px, calc(min(0.875rem, var(--corner, 9999px) * 1.2) - 5px))",
  };
}

/** What something that opens a list looks like. */
export const openerShape = (keys: boolean) =>
  cn(
    "moves inline-flex max-w-full items-center font-medium whitespace-nowrap outline-none select-none [--glint:none] disabled:cursor-default",
    keys && "focus:outline-1 focus:outline-offset-1 focus:outline-solid focus:outline-(--drop-muted)",
  );
export const openerLine = (open: boolean) =>
  cn(
    "border border-(--drop-line-strong) bg-(--drop-panel) hover:border-(--drop-faint)",
    open && "border-(--drop-faint)",
  );

export const Chevron = ({ open, className }: { open: boolean; className?: string }) => (
  <Icon
    d="m4.5 6.5 3.5 3.5 3.5-3.5"
    className={cn(
      "size-3.5 shrink-0 text-(--drop-muted) transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]",
      open && "rotate-180",
      className,
    )}
  />
);
