"use client";

import type { ComponentProps } from "react";
import type { Look } from "@/lib/look";
import { line } from "./parts/button-parts";
import { dress } from "./parts/dress";

export type SkipLinkProps = ComponentProps<"a"> &
  Look & {
    /** The part it goes to, by its id. */
    href?: string;
  };

/** Put it first on the page. Nobody sees it until Tab reaches it. */
export function SkipLink({
  href = "#main",
  children = "Skip to the content",
  onClick,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: SkipLinkProps) {
  return (
    <a
      {...props}
      href={href}
      onClick={(event) => {
        onClick?.(event);
        const target = document.getElementById(href.slice(href.indexOf("#") + 1));
        if (event.defaultPrevented || !target) return;
        // A link moves the page, and not always the keyboard.
        if (!target.matches("a[href], button, input, select, textarea, [tabindex]")) target.tabIndex = -1;
        target.focus();
      }}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "sr-only fixed start-3 top-3 z-50 rounded-[min(0.625rem,var(--btn-corner))] border border-(--btn-line) bg-(--btn-panel) px-4 py-2.5 text-sm font-medium text-(--btn-text) no-underline focus:not-sr-only focus:fixed focus:px-4 focus:py-2.5",
        line,
      )}
    >
      {children}
    </a>
  );
}
