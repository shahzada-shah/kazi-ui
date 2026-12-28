"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { addMonths, formatDay, yearOf } from "../calendar-dates";

/* The things a calendar is drawn with. */

/** Twelve months or twelve years, to get far without many presses. */
export function Choices({
  years,
  from,
  locale,
  min,
  max,
  now,
  today,
  onChoose,
}: {
  years: boolean;
  from: string;
  locale: string;
  min?: string;
  max?: string;
  now: string;
  today: string;
  onChoose: (day: string) => void;
}) {
  const length = years ? 4 : 7;
  return (
    <div className="-mt-7 grid h-[calc(var(--day)*var(--rows)+1.75rem)] grid-cols-3 gap-1 pt-1">
      {Array.from({ length: 12 }, (_, index) => addMonths(from, index * (years ? 12 : 1))).map((day) => {
        const part = day.slice(0, length);
        const off = Boolean((min && part < min.slice(0, length)) || (max && part > max.slice(0, length)));
        return (
          <button
            key={day}
            type="button"
            disabled={off}
            aria-pressed={part === now}
            onClick={() => onChoose(day)}
            className={cn(
              "moves grid place-items-center rounded-[min(var(--cal-corner),0.75rem)] font-medium outline-none hover:bg-(--cal-hover) focus-visible:outline-1 focus-visible:outline-solid focus-visible:-outline-offset-1 focus-visible:outline-(--cal-muted) disabled:pointer-events-none disabled:text-(--cal-faint)",
              part === today.slice(0, length) && "text-(--cal-tone)",
              part === now && "bg-(--cal-band)",
            )}
          >
            {years ? yearOf(day) : formatDay(day, locale, { month: "short" })}
          </button>
        );
      })}
    </div>
  );
}

/** Shows one page at a time. The next comes in from the side it lies on, or from above or below in scale. */
export function Pages({
  at,
  still,
  children,
}: {
  at: string;
  still: boolean;
  children: (at: string, leaving: boolean) => ReactNode;
}) {
  const incoming = useRef<HTMLDivElement>(null);
  const outgoing = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState({ at, old: "" });
  if (shown.at !== at) setShown({ at, old: still ? "" : shown.at });

  // Runs once for each turn of the page, and not when a day under the pointer changes.
  const { at: now, old } = shown;
  useLayoutEffect(() => {
    if (!old || !incoming.current || !outgoing.current) return;
    // Turning back quickly brings the same page in again, so it must not keep an earlier fade.
    for (const page of [incoming.current, outgoing.current])
      page.getAnimations().forEach((animation) => animation.cancel());
    const [kind, day] = now.split("|");
    const [oldKind, oldDay] = old.split("|");
    const easing = "cubic-bezier(0.22, 1, 0.36, 1)";
    const side = (day > oldDay ? 1 : -1) * (isRightToLeft(incoming.current) ? -1 : 1);
    const inner = kind[0] < oldKind[0] ? 1 : -1;
    const [enter, leave] =
      kind === oldKind
        ? [{ translate: `${side * 14}%` }, { translate: `${side * -5}%` }]
        : kind[0] === oldKind[0]
          ? [{}, {}]
          : [{ scale: `${1 - inner * 0.08}` }, { scale: `${1 + inner * 0.05}` }];
    // The old page is almost gone before the new one shows, so their numbers never mix.
    incoming.current.animate(
      [
        { opacity: 0, ...enter },
        { opacity: 1, translate: "0", scale: "1" },
      ],
      { duration: 320, delay: 60, easing, fill: "backwards" },
    );
    const leaving = outgoing.current.animate([{ opacity: 1 }, { opacity: 0, ...leave }], {
      duration: 110,
      easing: "ease-out",
      fill: "forwards",
    });
    leaving.onfinish = () => setShown((latest) => (latest.at === now ? { at: now, old: "" } : latest));
  }, [now, old]);

  return (
    <>
      <div key={shown.at} ref={incoming} data-page="now">
        {children(shown.at, false)}
      </div>
      {shown.old && (
        <div key={shown.old} ref={outgoing} inert aria-hidden className="pointer-events-none absolute inset-x-0 top-7">
          {children(shown.old, true)}
        </div>
      )}
    </>
  );
}

/* ---------- Icons ---------- */

/** Points right. */
export function Chevron({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      <path d="m6 3.5 4.5 4.5L6 12.5" />
    </svg>
  );
}

/** A page of a calendar, with the picked day on it. */
export function CalendarIcon({ day }: { day?: number }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      aria-hidden
      className="size-4.5"
    >
      <rect x="2.7" y="3.7" width="14.6" height="13.6" rx="3.6" />
      <path d="M6.7 2v3M13.3 2v3" />
      <text x="10" y="14" textAnchor="middle" stroke="none" fill="currentColor" className="text-[7.5px] font-bold">
        {day}
      </text>
    </svg>
  );
}

/* ---------- Style ---------- */

export const isRightToLeft = (element: Element | null) =>
  Boolean(element && getComputedStyle(element).direction === "rtl");

export const daySize = {
  small: "[--day:2.125rem] text-[0.8125rem]",
  medium: "[--day:2.5rem] text-sm",
  large: "[--day:2.875rem] text-base",
};

export const cardStyle = "rounded-(--cal-corner-out) border border-(--cal-line) bg-(--cal-panel) p-4";

export const plainButton =
  "inline-flex items-center justify-center rounded-(--cal-corner-in) outline-none transition-colors duration-150 hover:bg-(--cal-hover) focus-visible:outline-1 focus-visible:outline-solid focus-visible:-outline-offset-1 focus-visible:outline-(--cal-muted)";

/**
 * Its colors, from the theme around it: Kazi UI's, one that follows shadcn/ui, or the browser's own.
 * With a theme of its own, it takes nothing from outside that may not suit it.
 */
export function colors(themed: boolean, accented: boolean) {
  const text = "var(--foreground, CanvasText)";
  const solid = themed ? "var(--primary-from, var(--foreground))" : "var(--primary-from, var(--primary, CanvasText))";
  const mix = (color: string, amount: number) => `color-mix(in srgb, ${color} ${amount}%, transparent)`;
  return {
    "--cal-text": text,
    "--cal-panel": themed ? "var(--surface)" : "var(--surface, var(--popover, var(--background, Canvas)))",
    "--cal-solid": solid,
    "--cal-on": themed && !accented ? "var(--surface)" : "var(--primary-foreground, Canvas)",
    "--cal-tone": "var(--tone, var(--cal-text))",
    "--cal-band": mix(solid, 14),
    "--cal-soft": mix(text, 72),
    "--cal-muted": mix(text, 60),
    "--cal-faint": mix(text, 30),
    "--cal-hover": mix(text, 7),
    "--cal-line": `var(--look-line, ${mix(text, 9)})`,
    "--cal-line-strong": `var(--look-line, ${mix(text, 18)})`,
    "--cal-corner": "var(--corner, 9999px)",
    "--cal-corner-in": "var(--corner, 9999px)",
    "--cal-corner-field": "min(0.75rem, var(--corner, 9999px))",
    "--cal-corner-out": "min(1.5rem, calc(var(--corner, 9999px) * 1.6))",
  };
}
