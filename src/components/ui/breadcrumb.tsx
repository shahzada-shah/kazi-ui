"use client";

import { useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { useIndicator } from "@/hooks/use-indicator";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { rove } from "@/lib/rove";
import { line, useStill } from "./parts/button-parts";
import { popupRow, popupShape, usePopup } from "./parts/popup";
import { ChevronRightIcon, MoreIcon } from "./parts/signs";
import { dress } from "./parts/dress";

export type BreadcrumbItem = {
  label: string;
  /** Where it goes. The last one is the page people are on, and needs none. */
  href?: string;
  icon?: ReactNode;
};

export type BreadcrumbProps = Omit<ComponentProps<"nav">, "children"> &
  Look & {
    /** The way here, from the top to this page. */
    items?: readonly BreadcrumbItem[];
    /** The most that show. The ones in the middle fold into a menu. */
    max?: number;
    /** What stands between two of them. */
    sign?: "chevron" | "slash";
    /** What the button for the folded ones is called, for screen readers. */
    moreLabel?: string;
  };

const NONE: readonly BreadcrumbItem[] = [];
const link = cn(
  "inline-flex min-w-0 items-center gap-1.5 rounded-[min(0.375rem,var(--btn-corner))] text-(--btn-muted) no-underline transition-colors duration-150 hover:text-(--btn-tone) [&_svg]:size-4 [&_svg]:shrink-0",
  line,
);

export function Breadcrumb({
  items = NONE,
  max = 4,
  sign = "chevron",
  moreLabel = "Show the levels between",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: BreadcrumbProps) {
  const folds = items.length > Math.max(2, max);
  const last = Math.max(1, Math.max(2, max) - 2);
  const shown: (BreadcrumbItem | "more")[] = folds ? [items[0], "more", ...items.slice(-last)] : [...items];
  const between = items.slice(1, -last);
  const still = useStill(motion);
  const list = useRef<HTMLOListElement>(null);
  const now = `${items.length}-${items.at(-1)?.label}`;
  const spot = useIndicator(list, now);
  return (
    <nav
      aria-label="Breadcrumb"
      {...props}
      {...dress({ accent, theme, motion, corners, className, style }, "min-w-0 text-sm")}
    >
      <ol ref={list} className="relative flex list-none flex-wrap items-center gap-x-1.5 gap-y-1">
        {/* It slides to the level people are on. */}
        {spot && (
          <li
            aria-hidden
            role="presentation"
            data-mark=""
            className={cn(
              "pointer-events-none absolute top-0 left-0 rounded-[min(0.375rem,var(--btn-corner))] bg-(--btn-soft)",
              !still && "transition-[transform,width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
            )}
            style={{ width: spot.width, height: spot.height, transform: `translate(${spot.left}px, ${spot.top}px)` }}
          />
        )}
        {shown.map((item, index) => {
          const here = index === shown.length - 1;
          return (
            <li key={index} className="flex min-w-0 items-center gap-1.5 z-1">
              {index > 0 && (
                <span aria-hidden className="flex text-(--btn-faint)">
                  {sign === "slash" ? (
                    <span className="px-0.5 font-mono">/</span>
                  ) : (
                    <ChevronRightIcon size={14} className="rtl:-scale-x-100" />
                  )}
                </span>
              )}
              {item === "more" ? (
                <Folded items={between} label={moreLabel} still={motion} />
              ) : here || !item.href ? (
                <span
                  aria-current={here ? "page" : undefined}
                  data-item={here ? now : undefined}
                  className={cn(
                    "inline-flex min-w-0 items-center gap-1.5 [&_svg]:size-4 [&_svg]:shrink-0",
                    here ? "-mx-0.5 px-1.5 py-0.5 font-medium" : "text-(--btn-muted)",
                  )}
                >
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </span>
              ) : (
                <a href={item.href} className={link}>
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </a>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function Folded({
  items,
  label,
  still: motion,
}: {
  items: readonly BreadcrumbItem[];
  label: string;
  still: Look["motion"];
}) {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  usePopup(button, list, { open, onClose: () => setOpen(false) });
  return (
    <>
      <button
        ref={button}
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        className={cn(
          link,
          "relative h-6 cursor-pointer justify-center px-1 before:absolute before:-inset-1.5 hover:bg-(--btn-soft) aria-expanded:bg-(--btn-soft)",
        )}
      >
        <MoreIcon />
      </button>
      <ul
        ref={list}
        id={id}
        popover="manual"
        onKeyDown={rove}
        className={cn(popupShape(useStill(motion)), "min-w-40 list-none p-1")}
      >
        {items.map((item, index) => (
          <li key={index}>
            {item.href ? (
              <a data-item={index} href={item.href} className={popupRow}>
                {item.icon}
                {item.label}
              </a>
            ) : (
              <span className={cn(popupRow, "text-(--btn-muted) hover:bg-transparent")}>
                {item.icon}
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
