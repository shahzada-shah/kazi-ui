"use client";

import { useEffect, useRef, type ComponentProps } from "react";
import type { Look } from "@/lib/look";
import { paces, useStill } from "./parts/button-parts";
import { dress } from "./parts/dress";

export type TextRevealProps = Omit<ComponentProps<"p">, "children"> &
  Look & {
    /** The words. */
    children?: string;
    /** What it is on the page. */
    as?: "p" | "h1" | "h2" | "h3" | "span" | "div";
    /** All at once, or line by line as it stands on the page. */
    by?: "all" | "line";
    /** Fades in, or fades in and rises a little. */
    effect?: "fade" | "rise";
    /** How long each line takes, by name or in milliseconds. */
    speed?: "slow" | "normal" | "fast" | number;
    /** How long it waits first, in milliseconds. */
    delay?: number;
    /** Plays each time it comes into view, not only the first time. */
    again?: boolean;
  };

export function TextReveal({
  children = "",
  as: Tag = "p",
  by = "all",
  effect = "rise",
  speed = "slow",
  delay = 0,
  again = false,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: TextRevealProps) {
  const box = useRef<HTMLParagraphElement>(null);
  const still = useStill(motion);
  const time = typeof speed === "number" ? speed : paces[speed];
  // The words are on the page from the start. They are only moved once it comes into view.
  useEffect(() => {
    const element = box.current;
    if (!element || still || typeof IntersectionObserver === "undefined") return;
    let playing: Animation[] = [];
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      if (!again) observer.disconnect();
      playing.forEach((each) => each.cancel());
      const parts = by === "all" ? [element] : [...element.querySelectorAll<HTMLElement>("[data-word]")];
      const tops = [...new Set(parts.map((part) => part.offsetTop))].sort((a, b) => a - b);
      playing = parts.flatMap(
        (part) =>
          part.animate?.(
            [
              { opacity: 0, translate: effect === "rise" ? "0 0.5em" : "0 0" },
              { opacity: 1, translate: "0 0" },
            ],
            {
              duration: time,
              delay: delay + (by === "all" ? 0 : tops.indexOf(part.offsetTop) * 90),
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
              fill: "backwards",
            },
          ) ?? [],
      );
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      playing.forEach((each) => each.cancel());
    };
  }, [children, by, effect, time, delay, again, still]);
  return (
    <Tag {...props} ref={box as never} {...dress({ accent, theme, motion, corners, className, style }, "text-pretty")}>
      {by === "all"
        ? children
        : children.split(/(\s+)/).map((word, index) =>
            /^\s*$/.test(word) ? (
              word
            ) : (
              <span key={index} data-word="" className="inline-block">
                {word}
              </span>
            ),
          )}
    </Tag>
  );
}
