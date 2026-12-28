"use client";

import { onScreen } from "@/lib/on-screen";
import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { useKept } from "@/hooks/use-kept";
import { Input } from "../input";
import { lineInside } from "./button-parts";
import { SearchIcon } from "./signs";
import { dress } from "./dress";

export type Chat = {
  id: string;
  title: string;
  /** When, as people read it, such as `09:12`. */
  time?: string;
  /** The same for machines, such as `"2026-06-24T09:12"`. */
  dateTime?: string;
  /** Makes it a link. */
  href?: string;
};

export type HistoryBaseProps<Item extends Chat = Chat> = Omit<ComponentProps<"nav">, "children" | "defaultValue"> &
  Look & {
    /** The conversations, the newest first. */
    chats?: readonly Item[];
    /** The one that is open, when you keep it yourself. */
    value?: string | null;
    /** The one that is open at the start. */
    defaultValue?: string | null;
    /** Called with the id of the one that was opened. */
    onValueChange?: (id: string) => void;
    /** Leaves out the field to search. */
    hideSearch?: boolean;
    /** What it is, for screen readers. */
    label?: string;
    /** What the search field is called. */
    searchLabel?: string;
    /** What it says when nothing is found, or there is nothing yet. */
    emptyLabel?: string;
  };

export function HistoryBase<Item extends Chat>({
  chats,
  value,
  defaultValue = null,
  onValueChange,
  hideSearch = false,
  label = "Conversations",
  searchLabel = "Search conversations",
  emptyLabel = "Nothing here",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  arrange = (items) => [{ items }],
  tools,
  instead,
  ...props
}: HistoryBaseProps<Item> & {
  /** Puts them in groups. */
  arrange?: (items: readonly Item[]) => readonly { name?: string; items: readonly Item[] }[];
  /** Stands at the end of a row. */
  tools?: (item: Item) => ReactNode;
  /** Takes the place of the row, such as while it gets a new name. */
  instead?: (item: Item) => ReactNode;
}) {
  const id = useId();
  const looks = { accent, theme, motion, corners };
  const [open, setOpen] = useKept<string | null>(value, defaultValue, (next) => next !== null && onValueChange?.(next));
  const [typed, setTyped] = useState("");
  const words = typed.trim().toLowerCase();
  const found = (chats ?? []).filter((each) => each.title.toLowerCase().includes(words));
  const groups = arrange(found).filter(({ items }) => items.length);
  const row = (item: Item) => {
    const now = item.id === open;
    const inside = (
      <>
        <span className="min-w-0 flex-1 truncate">{item.title}</span>
        {item.time && (
          <time dateTime={item.dateTime} className="shrink-0 font-mono text-[0.75rem] text-(--btn-muted) tabular-nums">
            {item.time}
          </time>
        )}
      </>
    );
    const shape = cn(
      "flex h-9 min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-[inherit] px-2.5 text-start text-inherit no-underline",
      lineInside,
    );
    const shared = {
      "aria-current": now ? ("page" as const) : undefined,
      className: shape,
      onClick: () => setOpen(item.id),
    };
    return (
      <li
        key={item.id}
        className={cn(
          "group/chat relative flex min-w-0 items-center rounded-[min(0.5rem,var(--btn-corner))] transition-colors duration-150",
          now
            ? "bg-(--btn-soft) font-medium before:absolute before:inset-y-2.5 before:start-0 before:w-0.5 before:rounded-full before:bg-(--btn-live)"
            : "text-(--btn-muted) hover:bg-(--btn-soft) hover:text-(--btn-text)",
        )}
      >
        {instead?.(item) || (
          <>
            {item.href ? (
              <a {...shared} href={item.href}>
                {inside}
              </a>
            ) : (
              <button {...shared} type="button">
                {inside}
              </button>
            )}
            {tools && <span className="shrink-0 pe-1">{tools(item)}</span>}
          </>
        )}
      </li>
    );
  };
  return (
    <nav aria-label={label} {...props} {...dress({ ...looks, className, style }, "w-full min-w-0 text-start text-sm")}>
      {!hideSearch && (
        <Input
          {...looks}
          type="search"
          size="small"
          clearable
          icon={<SearchIcon />}
          aria-label={searchLabel}
          placeholder={searchLabel}
          value={typed}
          onValueChange={setTyped}
          className="mb-3"
        />
      )}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
        {groups.map(({ name, items }, index) => (
          <div key={name ?? index}>
            {name && (
              <p id={`${id}-${index}`} className="px-2.5 pb-1 text-[0.75rem] font-medium text-(--btn-muted)">
                {name}
              </p>
            )}
            <ul
              ref={onScreen}
              aria-labelledby={name ? `${id}-${index}` : undefined}
              className="kazi-list grid grid-cols-[minmax(0,1fr)] gap-0.5"
            >
              {items.map(row)}
            </ul>
          </div>
        ))}
      </div>
      <p role="status" className={cn("text-(--btn-muted)", !groups.length && "px-2.5 py-2")}>
        {groups.length ? "" : emptyLabel}
      </p>
    </nav>
  );
}
