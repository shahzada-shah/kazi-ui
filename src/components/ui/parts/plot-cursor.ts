"use client";

import { useState, type KeyboardEvent, type PointerEvent } from "react";

/** A line someone moves over a plot, with the pointer or with the arrow keys. */
export function usePlotCursor(from: number, to: number, stops?: readonly number[]) {
  const [at, setAt] = useState<number | null>(null);
  const near = (value: number) =>
    stops?.length
      ? stops.reduce((best, stop) => (Math.abs(stop - value) < Math.abs(best - value) ? stop : best))
      : Math.min(to, Math.max(from, value));
  const read = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    if (box.width) setAt(near(from + ((event.clientX - box.left) / box.width) * (to - from)));
  };
  const step = (by: number) =>
    setAt((now) => {
      if (now === null) return near(to);
      if (!stops?.length) return near(now + (by * (to - from)) / 60);
      const index = stops.indexOf(near(now)) + by;
      return stops[Math.min(stops.length - 1, Math.max(0, index))];
    });
  return {
    at,
    setAt,
    part: at === null ? null : (at - from) / (to - from || 1),
    plot: {
      role: "slider" as const,
      tabIndex: 0,
      "aria-valuemin": from,
      "aria-valuemax": to,
      "aria-valuenow": at ?? to,
      onPointerMove: read,
      onPointerDown: read,
      onPointerLeave: (event: PointerEvent<HTMLElement>) => event.pointerType === "mouse" && setAt(null),
      onBlur: () => setAt(null),
      onKeyDown(event: KeyboardEvent<HTMLElement>) {
        const way = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -10, PageUp: 10 }[event.key];
        if (way) step(way);
        else if (event.key === "Home") setAt(near(from));
        else if (event.key === "End") setAt(near(to));
        else if (event.key === "Escape" && at !== null) setAt(null);
        else return;
        event.preventDefault();
      },
    },
  };
}

/** Writes a moment as a time of day. */
export const clockIn = (locale: string, timeZone: string, seconds = false) => {
  const words = new Intl.DateTimeFormat(locale, {
    hour: "numeric",
    minute: "2-digit",
    ...(seconds && { second: "2-digit" }),
    timeZone,
  });
  return (at: number) => words.format(at);
};
