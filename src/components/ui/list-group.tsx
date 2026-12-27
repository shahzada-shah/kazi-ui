"use client";

import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { fact, lineInside, useStill } from "./parts/button-parts";
import type { ButtonSize } from "./parts/button-props";
import { dress, panel } from "./parts/dress";
import { join } from "./parts/field-parts";
import { Glide } from "./parts/glide";

export type ListGroupItem = {
  /** Tells it from the others. With one, the row opens when it is added, and closes when it is taken away. */
  id?: string;
  label: ReactNode;
  /** A quieter line under it. */
  hint?: ReactNode;
  /** An icon, or something like an Avatar. */
  icon?: ReactNode;
  /** A few quiet letters at the end, such as a count or a time. */
  detail?: ReactNode;
  /** Something of your own at the end, such as a Badge or a Switch. */
  end?: ReactNode;
  /** Makes the row a link. */
  href?: string;
  /** Makes the row a button. */
  onPress?: () => void;
  /** The one that is open or in use. */
  selected?: boolean;
  disabled?: boolean;
};

export type ListGroupProps = Omit<ComponentProps<"ul">, "children"> &
  Look & {
    /** The rows. Each is a link, a button, or only something to read. */
    items?: readonly ListGroupItem[];
    /** What the rows have in common, for screen readers. */
    label?: string;
    /** One card around all rows, only lines between them, or nothing. */
    variant?: "card" | "line" | "plain";
    /** How large the rows are. */
    size?: ButtonSize;
  };

const NONE: readonly ListGroupItem[] = [];
const rows = {
  small: "text-[0.8125rem] [--x:0.75rem] [--y:0.4375rem]",
  medium: "text-sm [--x:0.875rem] [--y:0.625rem]",
  large: "text-[0.9375rem] [--x:1rem] [--y:0.875rem]",
};

export function ListGroup({
  items = NONE,
  label,
  variant = "card",
  size = "medium",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ref,
  ...props
}: ListGroupProps) {
  const list = useRef<HTMLUListElement>(null);
  const lined = variant !== "plain";
  const still = useStill(motion);
  // Rows that were taken away stay for a moment, behind the one they stood under.
  const [seen, setSeen] = useState(items);
  const [gone, setGone] = useState<readonly { item: ListGroupItem; under?: string }[]>([]);
  const [fresh, setFresh] = useState<readonly string[]>([]);
  if (seen !== items) {
    setSeen(items);
    const had = new Set(seen.map(({ id }) => id));
    const has = new Set(items.map(({ id }) => id));
    const left = still
      ? []
      : seen.flatMap((item, index) => (item.id && !has.has(item.id) ? [{ item, under: seen[index - 1]?.id }] : []));
    const came = still ? [] : items.flatMap(({ id }) => (id && !had.has(id) ? [id] : []));
    if (left.length) setGone([...gone.filter(({ item }) => !left.some((each) => each.item.id === item.id)), ...left]);
    else if (gone.some(({ item }) => has.has(item.id))) setGone(gone.filter(({ item }) => !has.has(item.id)));
    if (came.length) setFresh(came);
  }
  useEffect(() => {
    if (!gone.length) return;
    const timer = setTimeout(() => setGone([]), 240);
    return () => clearTimeout(timer);
  }, [gone]);
  const shown: { item: ListGroupItem; leaves: boolean }[] = [];
  const add = (under: string | undefined) => {
    for (const each of gone) {
      if (each.under !== under) continue;
      shown.push({ item: each.item, leaves: true });
      if (each.item.id) add(each.item.id);
    }
  };
  if (gone.length) add(undefined);
  for (const item of items) {
    shown.push({ item, leaves: false });
    if (gone.length && item.id) add(item.id);
  }
  return (
    <ul
      role="list"
      aria-label={label}
      {...props}
      ref={join(list, ref)}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "relative isolate w-full min-w-0 list-none text-start",
        rows[size],
        variant === "card" && cn(panel, "overflow-clip"),
        variant === "plain" && "grid gap-0.5",
      )}
    >
      {shown.map(({ item, leaves }, index) => {
        const { href, onPress, selected, disabled } = item;
        const live = Boolean(href || onPress);
        const inside = (
          <>
            {item.icon && <span className="flex shrink-0 text-(--btn-muted) [&>svg]:size-[1.2em]">{item.icon}</span>}
            <span className="min-w-0 flex-1">
              <span className={cn("block text-pretty", (item.hint || live) && "font-medium")}>{item.label}</span>
              {item.hint && (
                <span className="block text-[0.925em] leading-snug font-normal text-pretty text-(--btn-muted)">
                  {item.hint}
                </span>
              )}
            </span>
            {item.detail !== undefined && (
              <span className={cn("shrink-0 text-(--btn-muted)", fact)}>{item.detail}</span>
            )}
          </>
        );
        const row = cn(
          "flex min-w-0 flex-1 items-center gap-3 px-(--x) py-(--y) text-start text-inherit no-underline",
          !lined && "rounded-[min(0.5rem,var(--btn-corner))]",
          live && !disabled && "cursor-pointer",
          live && lineInside,
        );
        const content = (
          <>
            {href && !disabled ? (
              <a href={href} data-glide="" aria-current={selected || undefined} className={row}>
                {inside}
              </a>
            ) : onPress ? (
              <button
                type="button"
                data-glide={disabled ? undefined : ""}
                onClick={onPress}
                disabled={disabled}
                aria-pressed={selected}
                className={cn(row, "disabled:cursor-default")}
              >
                {inside}
              </button>
            ) : (
              <div
                aria-disabled={disabled}
                role={disabled && href ? "link" : undefined}
                aria-current={selected || undefined}
                className={row}
              >
                {inside}
              </div>
            )}
            {item.end !== undefined && <span className="flex shrink-0 items-center pe-(--x)">{item.end}</span>}
          </>
        );
        const moves = item.id !== undefined && !still;
        return (
          <li
            key={item.id ?? index}
            inert={leaves}
            aria-hidden={leaves || undefined}
            className={cn(
              "relative",
              moves
                ? cn(
                    "grid grid-cols-[minmax(0,1fr)] transition-[grid-template-rows,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
                    leaves ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr]",
                    !leaves && fresh.includes(item.id!) && "starting:grid-rows-[0fr] starting:opacity-0",
                  )
                : "flex items-center",
              lined && "not-first:border-t not-first:border-(--btn-line)",
              variant === "plain" && "rounded-[min(0.5rem,var(--btn-corner))]",
              selected && "bg-(--btn-soft)",
              disabled && "opacity-45",
            )}
          >
            {moves ? <div className="flex min-h-0 min-w-0 items-center overflow-clip">{content}</div> : content}
          </li>
        );
      })}
      {items.some(({ href, onPress }) => href || onPress) && (
        <Glide row box={list} still={still} className={cn("-z-1", lined && "rounded-none")} />
      )}
    </ul>
  );
}
