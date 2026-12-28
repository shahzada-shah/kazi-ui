"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Aside } from "./parts/article-parts";
import { line } from "./parts/button-parts";
import { dress } from "./parts/dress";

export type GlossaryTermProps = Look & {
  /** The word in the text. */
  children?: ReactNode;
  /** What it means, in a sentence or two. */
  meaning?: ReactNode;
  /** The word as it stands in the glossary, when the text has another form of it. */
  term?: string;
  /** How it is said, or what kind of word it is. */
  detail?: string;
  /** Where there is more to read. */
  href?: string;
  /** What the link says. */
  linkLabel?: string;
  /** Your own classes for the word. */
  className?: string;
  /** Styles of your own, on the word. */
  style?: React.CSSProperties;
};

export function GlossaryTerm({
  children,
  meaning,
  term,
  detail,
  href,
  linkLabel = "Read more",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
}: GlossaryTermProps) {
  const looks = { accent, theme, motion, corners };
  const name = term ?? (typeof children === "string" ? children : "");
  return (
    <span {...dress({ ...looks, className, style }, "text-inherit")}>
      <Aside
        looks={looks}
        label={name ? `What ${name} means` : "What it means"}
        words={children ?? term}
        className="text-inherit underline decoration-(--btn-faint) decoration-dotted decoration-[1.5px] underline-offset-[0.2em] transition-colors duration-150 hover:decoration-current aria-expanded:decoration-current"
        note={
          <>
            {(name || detail) && (
              <span className="mb-1 block">
                <span className="font-semibold">{name}</span>
                {detail && <span className={cn("text-(--btn-muted)", name && "ms-2")}>{detail}</span>}
              </span>
            )}
            <span className="block text-(--btn-muted)">{meaning}</span>
            {href && (
              <a
                href={href}
                className={cn(
                  "mt-2 inline-block text-(--btn-text) underline decoration-(--btn-faint) underline-offset-3 hover:decoration-current",
                  line,
                )}
              >
                {linkLabel} {name && <span className="sr-only">about {name}</span>}
              </a>
            )}
          </>
        }
      />
    </span>
  );
}
