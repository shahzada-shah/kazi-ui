"use client";

import { useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { fact } from "./button-parts";
import { MenuButton } from "./menu-button";
import type { MenuItem } from "./menu-parts";
import { dress } from "./dress";

export type OverflowItem = Pick<MenuItem, "label" | "icon" | "href" | "disabled" | "danger" | "onSelect"> & {
  /** Its name in the list, for React. The label is used without it. */
  id?: string;
  /** What stands in the row, such as a Button or a Badge. The label is used without it. */
  content?: ReactNode;
};

export type OverflowBaseProps<Item extends OverflowItem = OverflowItem> = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** The things in the row, the first one first. */
    items?: readonly Item[];
    /** The room between them, in pixels. */
    gap?: 4 | 6 | 8 | 12 | 16;
    /** How many stay in the row, however little room there is. */
    min?: number;
    /** What the row holds, for screen readers. */
    label?: string;
    /** What the button for the rest is called, with how many there are. */
    moreLabel?: (count: number) => string;
    /** Runs when more or fewer fit. */
    onOverflowChange?: (hidden: readonly Item[]) => void;
  };

/** What comes after what, for the ones that go first when there is no room. */
type Ranking<Item> = (items: readonly Item[]) => readonly number[];
const last: Ranking<unknown> = (items) => items.map((_, index) => items.length - 1 - index);
const space = { 4: "gap-1", 6: "gap-1.5", 8: "gap-2", 12: "gap-3", 16: "gap-4" };

export function OverflowBase<Item extends OverflowItem>({
  items = [],
  gap = 8,
  min = 0,
  label,
  moreLabel = (count) => `${count} more`,
  onOverflowChange,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  leaving = last,
  trigger,
  ...props
}: OverflowBaseProps<Item> & {
  /** Which go first, as places in the list. */
  leaving?: Ranking<Item>;
  /** Stands in place of the button. */
  trigger?: (hidden: readonly Item[], looks: Look) => ReactNode;
}) {
  const row = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState<ReadonlySet<number>>(new Set());
  const looks = { accent, theme, motion, corners };
  const measure = () => {
    const box = row.current;
    if (!box) return;
    const parts = [...box.querySelectorAll<HTMLElement>(":scope > [data-part]")].map((part) => part.offsetWidth);
    const rest = box.querySelector<HTMLElement>(":scope > [data-rest]")?.offsetWidth ?? 0;
    let used = parts.reduce((sum, width) => sum + width + gap, -gap);
    const next = new Set<number>();
    if (used > box.clientWidth)
      for (const index of leaving(items)) {
        if (used + rest + gap <= box.clientWidth || items.length - next.size <= min) break;
        next.add(index);
        used -= parts[index] + gap;
      }
    if (next.size === gone.size && [...next].every((index) => gone.has(index))) return;
    setGone(next);
    onOverflowChange?.(items.filter((_, index) => next.has(index)));
  };
  const latest = useRef(measure);
  useLayoutEffect(() => {
    latest.current = measure;
    latest.current();
  });
  useLayoutEffect(() => {
    if (typeof ResizeObserver === "undefined") return;
    const watch = new ResizeObserver(() => latest.current());
    if (row.current) watch.observe(row.current);
    return () => watch.disconnect();
  }, []);
  const hidden = items.filter((_, index) => gone.has(index));
  const menu = hidden.map(({ label: name, icon, href, disabled, danger, onSelect }) => ({
    label: name,
    icon,
    href,
    disabled,
    danger,
    onSelect,
  }));
  return (
    <div
      role={label ? "group" : undefined}
      aria-label={label}
      {...props}
      {...dress({ ...looks, className, style }, "w-full min-w-0 text-sm")}
    >
      {/* What has no room stays in place unseen, so its width is always known. */}
      <div
        ref={row}
        className={cn("relative flex items-center overflow-x-clip [overflow-clip-margin:4px]", space[gap])}
      >
        {items.map((item, index) => (
          <span
            key={item.id ?? `${item.label}-${index}`}
            data-part
            className={cn("shrink-0", gone.has(index) && "invisible absolute")}
            inert={gone.has(index)}
          >
            {item.content ?? item.label}
          </span>
        ))}
        <span
          data-rest
          className={cn("shrink-0", !hidden.length && "invisible absolute")}
          inert={!hidden.length}
          aria-hidden={!hidden.length || undefined}
        >
          {trigger ? (
            trigger(hidden, looks)
          ) : (
            <MenuButton
              looks={looks}
              label={moreLabel(hidden.length)}
              icon={<span className={cn("text-[0.75rem]", fact)}>+{hidden.length || items.length}</span>}
              items={menu}
            />
          )}
        </span>
      </div>
    </div>
  );
}
