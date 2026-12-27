"use client";

import { useRef, useState, type ComponentProps } from "react";
import { useIndicator } from "@/hooks/use-indicator";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Button } from "./button";
import { ButtonGroup } from "./button-group";
import { fact, useStill } from "./parts/button-parts";
import type { ButtonSize } from "./parts/button-props";
import { pageList } from "./parts/page-list";
import { ChevronLeftIcon, ChevronRightIcon } from "./parts/signs";
import { dress } from "./parts/dress";

export type PaginationProps = Omit<ComponentProps<"nav">, "children" | "defaultValue" | "onChange"> &
  Look & {
    /** How many pages there are. */
    pages?: number;
    /** The page people are on, from 1, when you keep it yourself. */
    value?: number;
    /** The page they start on. */
    defaultValue?: number;
    /** Runs with the page someone goes to. */
    onValueChange?: (page: number) => void;
    /** Makes each page a link, for pages with an address of their own. */
    href?: (page: number) => string;
    /** Numbers side by side, the same on one surface, or only where they are. */
    variant?: "plain" | "group" | "compact";
    /** How many pages show on each side of this one. */
    around?: number;
    /** How large the buttons are. */
    size?: ButtonSize;
    /** The words screen readers hear. */
    labels?: { previous?: string; next?: string; page?: (page: number) => string };
  };

export function Pagination({
  pages = 1,
  value,
  defaultValue = 1,
  onValueChange,
  href,
  variant = "plain",
  around = 1,
  size = "medium",
  labels,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: PaginationProps) {
  const [kept, setKept] = useState(defaultValue);
  const last = Math.max(1, Math.floor(pages));
  const at = Math.min(last, Math.max(1, value ?? kept));
  const go = (page: number) => {
    if (page === at) return;
    setKept(page);
    onValueChange?.(page);
  };
  const to = (page: number) => ({
    href: href && page >= 1 && page <= last ? href(page) : undefined,
    onClick: () => go(page),
  });
  const inGroup = variant === "group";
  const still = useStill(motion);
  const row = useRef<HTMLDivElement>(null);
  // Only the plain one has a mark that slides. Until it is measured, the button has its own surface.
  const spot = useIndicator(row, variant === "plain" ? String(at) : "");
  const step = (page: number, label: string, icon: React.ReactNode) => (
    <Button
      size={size}
      variant="quiet"
      icon={icon}
      aria-label={label}
      disabled={page < 1 || page > last}
      {...to(page)}
    />
  );
  const previous = step(at - 1, labels?.previous ?? "Previous page", <ChevronLeftIcon className="rtl:-scale-x-100" />);
  const next = step(at + 1, labels?.next ?? "Next page", <ChevronRightIcon className="rtl:-scale-x-100" />);

  const numbers = pageList(last, at, Math.max(0, around)).map((page, index) =>
    page === 0 ? (
      <span
        key={`gap-${index}`}
        aria-hidden
        className="grid w-(--btn,2.5rem) place-items-center self-center text-(--btn-muted)"
      >
        …
      </span>
    ) : (
      <Button
        key={page}
        data-item={page}
        size={size}
        variant={page === at && !inGroup && !spot ? "soft" : "quiet"}
        aria-label={labels?.page?.(page) ?? `Page ${page}`}
        aria-current={page === at ? "page" : undefined}
        className={cn(
          "min-w-(--btn) px-2 font-mono text-[0.85em] font-normal tabular-nums",
          page === at && "text-(--btn-tone)",
          page === at && inGroup && "bg-(--btn-on-soft)",
          page === at && spot && "relative hover:bg-transparent",
        )}
        {...to(page)}
      >
        {page}
      </Button>
    ),
  );

  return (
    <nav
      aria-label="Pages"
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "flex max-w-full text-sm",
        size === "small" ? "[--btn:2rem]" : size === "large" ? "[--btn:2.875rem]" : "[--btn:2.5rem]",
      )}
    >
      {variant === "compact" ? (
        <div className="flex items-center gap-1">
          {previous}
          <span aria-live="polite" className={cn("min-w-16 text-center text-(--btn-muted)", fact)}>
            <span className="sr-only">Page </span>
            <span className="text-(--btn-tone)">{at}</span> / {last}
          </span>
          {next}
        </div>
      ) : inGroup ? (
        <ButtonGroup variant="outline" size={size}>
          {previous}
          {numbers}
          {next}
        </ButtonGroup>
      ) : (
        <div ref={row} className="relative flex flex-wrap items-center gap-1">
          {spot && (
            <span
              aria-hidden
              data-mark=""
              className={cn(
                "absolute top-0 left-0 rounded-(--btn-corner) bg-(--btn-soft)",
                !still && "transition-[transform,width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
              )}
              style={{ width: spot.width, height: spot.height, transform: `translate(${spot.left}px, ${spot.top}px)` }}
            />
          )}
          {previous}
          {numbers}
          {next}
        </div>
      )}
    </nav>
  );
}
