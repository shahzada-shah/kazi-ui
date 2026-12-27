"use client";

import { useId, useState, type ComponentProps, type DragEvent, type KeyboardEvent, type ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { fact, lineInside, useStill } from "./button-parts";
import type { ButtonSize } from "./button-props";
import { useTypeahead } from "./menu-parts";
import { Reveal } from "./reveal";
import { ChevronRightIcon } from "./signs";
import { dress } from "./dress";

export type TreeItem = {
  /** What you know it by. Left out, it is the label. */
  id?: string;
  label: string;
  icon?: ReactNode;
  /** A few quiet letters at the end, such as a count. */
  detail?: ReactNode;
  /** What is in it. An empty list can be opened too. */
  items?: readonly TreeItem[];
  disabled?: boolean;
};

export type TreeBaseProps = Omit<ComponentProps<"ul">, "children" | "defaultValue"> &
  Look & {
    /** What is in it, each with what is inside of it. */
    items?: readonly TreeItem[];
    /** The one that is picked, by its id, when you keep it yourself. */
    value?: string | null;
    /** The one that is picked at the start. */
    defaultValue?: string | null;
    /** Called with the id of the one that was picked. */
    onValueChange?: (id: string) => void;
    /** The ones that are open, by their ids, when you keep them yourself. */
    expanded?: readonly string[];
    /** The folders that are open at the start. */
    defaultExpanded?: readonly string[];
    /** Called with every folder that is open. */
    onExpandedChange?: (ids: readonly string[]) => void;
    /** What it holds, for screen readers. */
    label?: string;
    /** How large it is. */
    size?: ButtonSize;
    /** Thin lines that show what belongs together. */
    lines?: boolean;
  };

/** Where a row is: the ones it is in, and its place among the ones beside it. */
export type Branch = {
  item: TreeItem;
  id: string;
  parents: readonly string[];
  index: number;
  beside: readonly TreeItem[];
};
export type RowExtra = {
  /** What is drawn in place of the label. */ face?: ReactNode;
  lead?: ReactNode;
  className?: string;
  checked?: boolean | "mixed";
  draggable?: boolean;
  onDragStart?: (event: DragEvent) => void;
  onDragOver?: (event: DragEvent) => void;
  onDragLeave?: () => void;
  onDrop?: (event: DragEvent) => void;
  onDragEnd?: () => void;
};

export const idOf = (item: TreeItem) => item.id ?? item.label;
const NONE: readonly string[] = [];
const sizes = {
  small: "text-[0.8125rem] [--row:1.75rem]",
  medium: "text-sm [--row:2.125rem]",
  large: "text-[0.9375rem] [--row:2.5rem]",
};

export function TreeBase({
  items = [],
  value,
  defaultValue = null,
  onValueChange,
  expanded,
  defaultExpanded = NONE,
  onExpandedChange,
  label = "Tree",
  size = "medium",
  lines = true,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  onKeyDown,
  extra,
  onRowKey,
  ...props
}: TreeBaseProps & {
  /** Adds to a row, such as a check box. */
  extra?: (branch: Branch) => RowExtra;
  /** Hears a key first. True when it did something with it. */
  onRowKey?: (event: KeyboardEvent<HTMLElement>, id: string) => boolean;
}) {
  const base = useId();
  const [picked, setPicked] = useKept<string | null>(value, defaultValue, (id) => id !== null && onValueChange?.(id));
  const [open, setOpen] = useKept(expanded, defaultExpanded, onExpandedChange);
  const [stop, setStop] = useState<string | null>(null);
  const still = useStill(motion);
  const type = useTypeahead();
  const toggle = (id: string, to = !open.includes(id)) =>
    setOpen(to ? [...open, id] : open.filter((each) => each !== id));
  const shows = (id: string) => {
    const find = (list: readonly TreeItem[]): boolean =>
      list.some((item) => idOf(item) === id || (open.includes(idOf(item)) && find(item.items ?? [])));
    return find(items);
  };
  // Tab comes back to where the keys were last, then to the picked one, then to the first.
  const tab = [stop, picked].find((id) => id !== null && shows(id)) ?? (items[0] && idOf(items[0]));

  function keys(event: KeyboardEvent<HTMLUListElement>) {
    onKeyDown?.(event);
    const row = event.target as HTMLElement;
    const id = row.dataset.tree;
    if (event.defaultPrevented || id === undefined) return;
    if (onRowKey?.(event, id)) return event.preventDefault();
    const rows = [...event.currentTarget.querySelectorAll<HTMLElement>("[data-tree]")].filter(
      (each) => !each.closest("[inert]"),
    );
    const at = rows.indexOf(row);
    const isOpen = row.getAttribute("aria-expanded");
    const rtl = getComputedStyle(row).direction === "rtl";
    const go = (to?: HTMLElement) => to?.focus();
    const inward = event.key === (rtl ? "ArrowLeft" : "ArrowRight");
    if (event.key === "ArrowDown") go(rows[at + 1]);
    else if (event.key === "ArrowUp") go(rows[at - 1]);
    else if (event.key === "Home") go(rows[0]);
    else if (event.key === "End") go(rows.at(-1));
    else if (inward) {
      if (isOpen === "false") toggle(id, true);
      else if (isOpen === "true") go(rows[at + 1]);
    } else if (event.key === (rtl ? "ArrowRight" : "ArrowLeft")) {
      if (isOpen === "true") toggle(id, false);
      else go(row.parentElement?.closest<HTMLElement>("[data-tree]") ?? undefined);
    } else if (event.key === "Enter" || event.key === " ") row.querySelector<HTMLElement>("[data-press]")?.click();
    else {
      if (type(event, rows)) event.preventDefault();
      return;
    }
    event.preventDefault();
  }

  const list = (list: readonly TreeItem[], parents: readonly string[]) =>
    list.map((item, index) => {
      const id = idOf(item);
      const isOpen = item.items ? open.includes(id) : undefined;
      const more = extra?.({ item, id, parents, index, beside: list });
      const { lead, face, checked, className: added, ...drag } = more ?? {};
      return (
        <li
          key={id}
          role="treeitem"
          aria-labelledby={`${base}-${parents.length}-${id}`.replace(/\s/g, "_")}
          aria-level={parents.length + 1}
          aria-setsize={list.length}
          aria-posinset={index + 1}
          aria-expanded={isOpen}
          aria-selected={checked === undefined ? picked === id : undefined}
          aria-checked={checked}
          aria-disabled={item.disabled || undefined}
          data-tree={id}
          data-name={item.label}
          tabIndex={tab === id ? 0 : -1}
          onFocus={(event) => event.target === event.currentTarget && setStop(id)}
          className="outline-none"
        >
          <div
            {...drag}
            data-press=""
            onClick={() => {
              if (item.disabled) return;
              setStop(id);
              setPicked(id);
              if (item.items) toggle(id);
            }}
            className={cn(
              "relative flex min-h-(--row) cursor-pointer items-center gap-2 rounded-[min(0.5rem,var(--btn-corner))] pe-2.5 text-(--btn-muted) transition-colors duration-150 select-none hover:bg-(--btn-soft) hover:text-(--btn-text) [&_svg]:size-4 [&_svg]:shrink-0",
              "[[data-tree]:focus-visible>&]:outline-1 [[data-tree]:focus-visible>&]:-outline-offset-3 [[data-tree]:focus-visible>&]:outline-current [[data-tree]:focus-visible>&]:outline-solid",
              picked === id && "bg-(--btn-soft) font-medium text-(--btn-text)",
              item.disabled && "cursor-default opacity-50 hover:bg-transparent",
              added,
            )}
            style={{ paddingInlineStart: `${0.5 + parents.length * 1.125}rem` }}
          >
            {lines &&
              parents.map((_, depth) => (
                <span
                  key={depth}
                  aria-hidden
                  className="absolute inset-y-0 w-px bg-(--btn-line)"
                  style={{ insetInlineStart: `${0.9375 + depth * 1.125}rem` }}
                />
              ))}
            <span aria-hidden className="grid size-4 shrink-0 place-items-center">
              {item.items && (
                <ChevronRightIcon
                  className={cn(
                    "size-3.5! rtl:-scale-x-100",
                    !still && "transition-[rotate] duration-200",
                    isOpen && "rotate-90 rtl:-rotate-90",
                  )}
                />
              )}
            </span>
            {lead}
            {item.icon && (
              <span aria-hidden className="flex">
                {item.icon}
              </span>
            )}
            <span id={`${base}-${parents.length}-${id}`.replace(/\s/g, "_")} className="min-w-0 flex-1 truncate">
              {face ?? item.label}
            </span>
            {item.detail !== undefined && (
              <span className={cn("shrink-0 text-(--btn-muted)", fact)}>{item.detail}</span>
            )}
          </div>
          {item.items && item.items.length > 0 && (
            <Reveal open={Boolean(isOpen)} still={still}>
              <ul role="group" className="m-0 list-none p-0">
                {branches(item.items, [...parents, id])}
              </ul>
            </Reveal>
          )}
        </li>
      );
    });
  // Named apart from `list`, so a branch can hold branches.
  function branches(items: readonly TreeItem[], parents: readonly string[]): ReactNode {
    return list(items, parents);
  }
  return (
    <ul
      role="tree"
      aria-label={label}
      {...props}
      onKeyDown={keys}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "m-0 w-full min-w-0 list-none p-0 text-start",
        sizes[size],
        lineInside,
      )}
    >
      {branches(items, NONE)}
    </ul>
  );
}
