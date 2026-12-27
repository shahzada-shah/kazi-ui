"use client";

import { Children, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Button } from "../button";
import { fact, line, useStill } from "./button-parts";
import { ChevronLeftIcon, ChevronRightIcon } from "./signs";
import { dress } from "./dress";

export type CarouselBaseProps = Omit<ComponentProps<"section">, "defaultValue" | "onChange"> &
  Look & {
    /** The slides, one element each. */
    children?: ReactNode;
    /** What the slides are, for screen readers. */
    label?: string;
    /** The slide that shows, from 0, when you keep that yourself. */
    value?: number;
    /** The slide at the start. */
    defaultValue?: number;
    /** Runs with the slide someone goes to. */
    onValueChange?: (slide: number) => void;
    /** Goes from the last one to the first. */
    loop?: boolean;
    /** What shows how many there are: a line for each, a count, or nothing. */
    shows?: "lines" | "count" | "none";
    /** The words screen readers hear. */
    labels?: { previous?: string; next?: string; slide?: (slide: number, of: number) => string };
  };

export function CarouselBase({
  children,
  label = "Slides",
  value,
  defaultValue = 0,
  onValueChange,
  loop = false,
  shows = "lines",
  labels,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  frame,
  ...props
}: CarouselBaseProps & {
  /** Shows the slides another way than in a row. */
  frame?: (
    slides: readonly ReactNode[],
    at: number,
    still: boolean,
    nameOf: (slide: number, of: number) => string,
  ) => ReactNode;
}) {
  const slides = Children.toArray(children);
  const count = slides.length;
  const [kept, setKept] = useState(defaultValue);
  const at = Math.max(0, Math.min(count - 1, value ?? kept));
  const still = useStill(motion);
  const nameOf = labels?.slide ?? ((slide: number, of: number) => `${slide} of ${of}`);
  const go = (to: number) => {
    const next = loop ? (to + count) % count : Math.max(0, Math.min(count - 1, to));
    if (next === at || !count) return;
    setKept(next);
    onValueChange?.(next);
  };
  return (
    <section
      aria-roledescription="carousel"
      aria-label={label}
      {...props}
      onKeyDown={(event) => {
        props.onKeyDown?.(event);
        if (
          event.defaultPrevented ||
          (event.target as Element).closest("input, textarea, select, [contenteditable=true], [data-slide] [role]")
        )
          return;
        const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
        if (!step) return;
        event.preventDefault();
        go(at + (getComputedStyle(event.currentTarget).direction === "rtl" ? -step : step));
      }}
      {...dress({ accent, theme, motion, corners, className, style }, "w-full min-w-0 text-sm")}
    >
      {frame?.(slides, at, still, nameOf) ?? (
        <div data-track="" className="overflow-clip rounded-[min(1rem,var(--btn-corner))]">
          <div
            className={cn(
              "flex [--way:-1] rtl:[--way:1]",
              !still && "transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
            )}
            style={{ transform: `translateX(calc(var(--way) * ${at * 100}% + var(--drag, 0px)))` }}
          >
            {slides.map((slide, index) => (
              <div
                key={index}
                data-slide={index}
                role="group"
                aria-roledescription="slide"
                aria-label={nameOf(index + 1, count)}
                inert={index !== at}
                className="w-full shrink-0"
              >
                {slide}
              </div>
            ))}
          </div>
        </div>
      )}
      <span aria-live="polite" className="sr-only">
        {count > 0 && nameOf(at + 1, count)}
      </span>
      <div className="mt-3 flex items-center justify-between gap-3">
        <Button
          size="small"
          variant="quiet"
          icon={<ChevronLeftIcon className="rtl:-scale-x-100" />}
          aria-label={labels?.previous ?? "Previous slide"}
          disabled={!loop && at === 0}
          onClick={() => go(at - 1)}
        />
        {shows === "count" && (
          <span aria-hidden className={cn("text-(--btn-muted)", fact)}>
            <span className="text-(--btn-tone)">{count ? at + 1 : 0}</span> / {count}
          </span>
        )}
        {shows === "lines" && (
          <div className="flex min-w-0 items-center">
            {slides.map((_, index) => (
              <button
                key={index}
                type="button"
                aria-label={nameOf(index + 1, count)}
                aria-current={index === at || undefined}
                onClick={() => go(index)}
                className={cn(
                  "group/line flex h-6 cursor-pointer items-center rounded-[min(0.375rem,var(--btn-corner))] px-1",
                  line,
                )}
              >
                <span
                  className={cn(
                    "block h-0.5 rounded-full transition-[width,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                    index === at ? "w-6 bg-(--btn-solid)" : "w-3 bg-(--btn-faint) group-hover/line:bg-(--btn-muted)",
                  )}
                />
              </button>
            ))}
          </div>
        )}
        <Button
          size="small"
          variant="quiet"
          icon={<ChevronRightIcon className="rtl:-scale-x-100" />}
          aria-label={labels?.next ?? "Next slide"}
          disabled={!loop && at >= count - 1}
          onClick={() => go(at + 1)}
        />
      </div>
    </section>
  );
}
