"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { lineInside } from "./parts/button-parts";
import type { NavItem } from "./parts/nav-parts";
import { dress } from "./parts/dress";

export type BottomNavigationItem = NavItem & {
  icon: ReactNode;
  /** The icon while this is the page people are on, such as the solid one. */
  currentIcon?: ReactNode;
  /** Read out after the words, such as `3 new`. */
  note?: string;
  /** Makes it a button. */
  onPress?: () => void;
};

export type BottomNavigationProps = Omit<ComponentProps<"nav">, "children"> &
  Look & {
    /** Three to five places. */
    items?: readonly BottomNavigationItem[];
    /** Stays at the bottom of the screen, or where you put it. */
    placement?: "fixed" | "inline";
    /** Across the whole width, or a bar that floats a little above the edge. */
    variant?: "bar" | "float";
    /** Shows the words under the icons. A screen reader always reads them. */
    hideLabels?: boolean;
    /** What it leads through, for screen readers. */
    label?: string;
  };

export function BottomNavigation({
  items = [],
  placement = "fixed",
  variant = "bar",
  hideLabels = false,
  label = "Main",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: BottomNavigationProps) {
  const fixed = placement === "fixed";
  const float = variant === "float";
  return (
    <nav
      aria-label={label}
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "border-(--btn-line) bg-(--btn-panel) text-[0.75rem]",
        float
          ? "mx-auto w-[calc(100%-1.5rem)] max-w-sm rounded-[min(1.25rem,var(--btn-corner))] border p-1"
          : "w-full border-t px-2 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))]",
        fixed && cn("fixed inset-x-0 z-40", float ? "bottom-[max(0.75rem,env(safe-area-inset-bottom))]" : "bottom-0"),
      )}
    >
      <ul role="list" className="mx-auto flex max-w-lg list-none">
        {items.map(({ label: name, href, icon, currentIcon, current, note, onPress }, index) => {
          const shape = cn(
            "flex h-12 w-full min-w-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-[min(1rem,var(--btn-corner))] text-(--btn-muted) no-underline transition-colors duration-150 hover:text-(--btn-tone) [&_svg]:size-5",
            current && "font-medium text-(--btn-tone)",
            current && hideLabels && "bg-(--btn-soft)",
            lineInside,
          );
          const inside = (
            <>
              <span aria-hidden className="flex">
                {current ? (currentIcon ?? icon) : icon}
              </span>
              <span className={cn("max-w-full truncate px-0.5 leading-none", hideLabels && "sr-only")}>
                {name}
                {note && <span className="sr-only">, {note}</span>}
              </span>
            </>
          );
          return (
            <li key={index} className="min-w-0 flex-1">
              {href ? (
                <a href={href} aria-current={current ? "page" : undefined} className={shape}>
                  {inside}
                </a>
              ) : (
                <button type="button" onClick={onPress} aria-current={current ? "page" : undefined} className={shape}>
                  {inside}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
