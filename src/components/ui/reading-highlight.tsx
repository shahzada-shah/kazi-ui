"use client";

import { useCallback, useRef, type ComponentProps } from "react";
import { useScrollPart } from "@/hooks/use-scroll-part";
import type { Look } from "@/lib/look";
import { useStill } from "./parts/button-parts";
import { dress } from "./parts/dress";

export type ReadingHighlightProps = Omit<ComponentProps<"p">, "children"> &
  Look & {
    /** The words. */
    children?: string;
    /** What it is on the page. */
    as?: "p" | "h1" | "h2" | "h3" | "blockquote" | "div";
    /** Goes on word by word, or line by line as it stands on the page. */
    by?: "word" | "line";
    /** What was read stays dark. Without it, only where people are does. */
    keeps?: boolean;
  };

export function ReadingHighlight({
  children = "",
  as: Tag = "p",
  by = "word",
  keeps = true,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: ReadingHighlightProps) {
  const box = useRef<HTMLParagraphElement>(null);
  const still = useStill(motion);
  const draw = useCallback(
    (part: number) => {
      const words = [...(box.current?.querySelectorAll<HTMLElement>("[data-word]") ?? [])];
      const tops = [...new Set(words.map((word) => word.offsetTop))].sort((a, b) => a - b);
      const place = (word: HTMLElement, index: number) => (by === "word" ? index : tops.indexOf(word.offsetTop));
      const all = by === "word" ? words.length : tops.length;
      const now = Math.min(all - 1, Math.floor(part * all));
      words.forEach((word, index) => {
        const at = place(word, index);
        word.toggleAttribute("data-later", part < 1 && (at > now || (!keeps && at < now)));
      });
    },
    [by, keeps],
  );
  useScrollPart(box, draw, { from: 0.75, to: 0.45, edge: "bottom", active: !still });
  return (
    <Tag
      {...(props as object)}
      ref={box as never}
      {...dress({ accent, theme, motion, corners, className, style }, "text-pretty text-(--btn-text)")}
    >
      {/* All of it is dark until it is on the page and people can scroll. */}
      {children.split(/(\s+)/).map((word, index) =>
        /^\s*$/.test(word) ? (
          word
        ) : (
          <span
            key={index}
            data-word=""
            className="transition-colors duration-200 data-later:text-(--btn-muted) motion-reduce:transition-none"
          >
            {word}
          </span>
        ),
      )}
    </Tag>
  );
}
