"use client";

import type { ComponentProps } from "react";
import type { Look } from "@/lib/look";
import { cn } from "@/lib/cn";
import { useStill } from "./parts/button-parts";
import { dress } from "./parts/dress";

export type StreamingTextProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** What has arrived so far. Give it all of it each time. An empty line starts a new paragraph. */
    text?: string;
    /** More is on its way. */
    streaming?: boolean;
    /** What screen readers hear while nothing has arrived. */
    waitingLabel?: string;
  };

const RECENT = 24;

export function StreamingText({
  text = "",
  streaming = false,
  waitingLabel = "Writing",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: StreamingTextProps) {
  const still = useStill(motion);
  const parts = text.split(/\n{2,}/);
  return (
    // It is read out once it is all there, not word by word.
    <div
      {...props}
      aria-live="polite"
      aria-busy={streaming}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "min-h-[1lh] w-full min-w-0 text-start leading-relaxed wrap-anywhere",
      )}
    >
      {streaming && !text.trim() && (
        <span
          className={cn(
            "inline-block h-[0.9em] w-24 rounded-[min(0.375rem,var(--btn-corner))] bg-(--btn-soft-hover) align-middle",
            !still && "animate-pulse motion-reduce:animate-none",
          )}
        >
          <span className="sr-only">{waitingLabel}</span>
        </span>
      )}
      {parts.map((part, index) => {
        if (!streaming || still || index < parts.length - 1)
          return (
            <p key={index} className="whitespace-pre-wrap not-first:mt-[0.75em]">
              {part}
            </p>
          );
        // Only the last few words can still be fading in. The rest is plain text, so a long answer stays light.
        const words = part.match(/\s*\S+/g) ?? [];
        const settled = Math.max(0, words.length - RECENT);
        return (
          <p key={index} className="whitespace-pre-wrap not-first:mt-[0.75em]">
            {words.slice(0, settled).join("")}
            {words.slice(settled).map((word, place) => (
              <span key={settled + place} className="transition-opacity duration-300 ease-out starting:opacity-0">
                {word}
              </span>
            ))}
          </p>
        );
      })}
    </div>
  );
}
