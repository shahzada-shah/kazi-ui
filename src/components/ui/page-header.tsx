"use client";

import { onScreen } from "@/lib/on-screen";
import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Breadcrumb, type BreadcrumbItem } from "./breadcrumb";
import { lineInside, useStill } from "./parts/button-parts";
import { dress } from "./parts/dress";
import { Tabs } from "./tabs";

export type PageHeaderTab = {
  label: string;
  /** Its name in `tab`. Left out, it is the label. */
  value?: string;
  /** How many are behind it. */
  count?: number;
  /** Leads to a page. With this the tabs are links. */
  href?: string;
};
export type PageHeaderProps = Omit<ComponentProps<"header">, "children" | "title"> &
  Look & {
    /** The name of the page. */
    title?: ReactNode;
    /** A line under the name. */
    description?: ReactNode;
    /** The way to this page. */
    breadcrumb?: readonly BreadcrumbItem[];
    /** What people can do here, such as two Buttons. */
    actions?: ReactNode;
    /** The parts of the page. */
    tabs?: readonly PageHeaderTab[];
    /** Which part shows, by value. */
    tab?: string;
    /** Which part shows at the start. */
    defaultTab?: string;
    /** Runs when someone picks another part. */
    onTabChange?: (value: string) => void;
    /** Stays at the top as a thin bar once people scroll past it. */
    compact?: boolean;
    /** Which heading it is in the page. */
    level?: 1 | 2 | 3;
  };

const words = (value: number) => value.toLocaleString("en-US");

/** The top of a page: where you are, what it is called, and what you can do there. */
export function PageHeader({
  title,
  description,
  breadcrumb,
  actions,
  tabs,
  tab,
  defaultTab,
  onTabChange,
  compact = false,
  level = 1,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: PageHeaderProps) {
  const looks = { accent, theme, motion, corners };
  const still = useStill(motion);
  const Heading = `h${level}` as "h1";
  const head = useRef<HTMLElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const [past, setPast] = useState(false);
  const [high, setHigh] = useState(0);

  useEffect(() => {
    const [box, over] = [head.current, top.current];
    if (!compact || !box || !over || typeof IntersectionObserver === "undefined") return;
    // It sticks once only the tabs and the room of the bar are left, so nothing on the page moves.
    const size = new ResizeObserver(() => setHigh(over.offsetHeight));
    const seen = new IntersectionObserver(([entry]) =>
      setPast(!entry.isIntersecting && entry.boundingClientRect.top < (entry.rootBounds?.top ?? 0)),
    );
    size.observe(over);
    seen.observe(over.querySelector("[data-title]") ?? over);
    return () => {
      size.disconnect();
      seen.disconnect();
    };
  }, [compact]);

  const bar = compact && past;
  const links = tabs?.some(({ href }) => href);
  const chosen = tab ?? defaultTab ?? tabs?.[0]?.value ?? tabs?.[0]?.label;
  const shape = dress(
    { ...looks, className, style },
    "w-full min-w-0 text-start",
    compact && "sticky z-10 bg-(--btn-panel)",
  );
  return (
    <header
      {...props}
      ref={head}
      {...shape}
      style={{ ...shape.style, ...(compact && high > 0 && { top: `${48 - high}px` }) }}
    >
      <div ref={top} className={cn("relative grid gap-3", tabs?.length ? "pb-3" : "pb-4")}>
        {breadcrumb && breadcrumb.length > 0 && (
          <Breadcrumb {...looks} items={breadcrumb} className="text-[0.8125rem]" />
        )}
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
          <div className="grid min-w-0 flex-1 basis-64 gap-1">
            <Heading data-title="" className="text-xl font-semibold tracking-[-0.015em] text-balance">
              {title}
            </Heading>
            {description && <p className="max-w-prose text-sm text-pretty text-(--btn-muted)">{description}</p>}
          </div>
          {actions && !bar && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
        {bar && (
          <div
            data-compact=""
            className={cn(
              "absolute inset-x-0 bottom-0 flex h-12 items-center justify-between gap-4 bg-(--btn-panel)",
              !tabs?.length && "border-b border-(--btn-line)",
              !still && "transition-opacity duration-200 starting:opacity-0",
            )}
          >
            <span aria-hidden className="min-w-0 truncate text-[0.9375rem] font-medium">
              {title}
            </span>
            {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
          </div>
        )}
      </div>
      {tabs &&
        tabs.length > 0 &&
        (links ? (
          <nav aria-label="Parts of this page" className="border-b border-(--btn-line)">
            <ul
              ref={onScreen}
              className="kazi-list -mb-px flex list-none gap-1 overflow-x-auto overscroll-x-contain p-0 [scrollbar-width:none]"
            >
              {tabs.map(({ label, value = label, count, href }) => {
                const on = value === chosen;
                return (
                  <li key={value} className="shrink-0">
                    <a
                      href={href}
                      aria-current={on ? "page" : undefined}
                      onClick={() => onTabChange?.(value)}
                      className={cn(
                        "flex h-10 items-center gap-2 rounded-[min(0.375rem,var(--btn-corner))] px-3 text-sm font-medium no-underline transition-colors duration-200",
                        lineInside,
                        on
                          ? "text-(--btn-tone) [background:linear-gradient(var(--btn-tone),var(--btn-tone))_bottom/100%_1.5px_no-repeat]"
                          : "text-(--btn-muted) hover:text-(--btn-tone)",
                      )}
                    >
                      {label}
                      {count !== undefined && (
                        <span className="rounded-[min(0.3125rem,var(--btn-corner))] bg-(--btn-soft) px-[0.4em] font-mono text-[0.75rem] font-normal tabular-nums">
                          {words(count)}
                        </span>
                      )}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
        ) : (
          <Tabs
            {...looks}
            label="Parts of this page"
            value={tab}
            defaultValue={defaultTab}
            onValueChange={onTabChange}
            items={tabs.map(({ label, value, count }) => ({
              label,
              value,
              detail: count === undefined ? undefined : words(count),
            }))}
          />
        ))}
    </header>
  );
}
