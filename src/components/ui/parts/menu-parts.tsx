"use client";

import { useRef, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { rove } from "@/lib/rove";
import { popupRow } from "./popup";
import { Keys } from "./tooltip-parts";

export type MenuItem = {
  label: string;
  icon?: ReactNode;
  /** The keys that do the same, such as `⌘S`. They are only shown. */
  keys?: string;
  /** Makes it a link. */
  href?: string;
  disabled?: boolean;
  /** For something that removes. */
  danger?: boolean;
  /** Runs when it is chosen. */
  onSelect?: () => void;
};

/** Goes to the next row that starts with what is typed. */
export function useTypeahead() {
  const typed = useRef({ text: "", at: 0 });
  return (event: KeyboardEvent<HTMLElement>, rows: HTMLElement[]) => {
    if (event.key.length !== 1 || event.key === " " || event.ctrlKey || event.metaKey || event.altKey) return false;
    const now = event.timeStamp;
    typed.current = {
      text: (now - typed.current.at < 600 ? typed.current.text : "") + event.key.toLowerCase(),
      at: now,
    };
    const { text } = typed.current;
    const from = rows.indexOf(document.activeElement as HTMLElement) + (text.length > 1 ? 0 : 1);
    const found = [...rows.slice(from), ...rows.slice(0, from)].find((row) =>
      (row.dataset.name ?? row.textContent ?? "").trim().toLowerCase().startsWith(text),
    );
    found?.focus();
    return true;
  };
}

/** Rows to choose from. `inside` draws what stands before and after the words. */
export function MenuRow({
  item,
  index,
  role = "menuitem",
  checked,
  expanded,
  lead,
  end,
  onPress,
  ...props
}: {
  item: MenuItem;
  index: number;
  role?: "menuitem" | "menuitemcheckbox" | "menuitemradio";
  checked?: boolean;
  expanded?: boolean;
  lead?: ReactNode;
  end?: ReactNode;
  onPress: () => void;
  onPointerEnter?: () => void;
  onKeyDown?: (event: KeyboardEvent<HTMLElement>) => void;
}) {
  const shared = {
    ...props,
    role,
    "aria-checked": checked,
    "aria-haspopup": expanded === undefined ? undefined : ("menu" as const),
    "aria-expanded": expanded,
    "aria-disabled": item.disabled || undefined,
    "data-item": item.disabled ? undefined : index,
    "data-name": item.label,
    tabIndex: -1,
    className: cn(
      popupRow,
      "cursor-pointer leading-5",
      item.danger && "text-(--btn-red)",
      item.disabled && "cursor-default opacity-50 hover:bg-transparent",
      expanded && "bg-(--btn-soft)",
    ),
    onClick: () => !item.disabled && onPress(),
  };
  const inside = (
    <>
      {lead}
      {item.icon && (
        <span aria-hidden className={cn("flex", !item.danger && "text-(--btn-muted)")}>
          {item.icon}
        </span>
      )}
      <span className="min-w-0 flex-1 truncate">{item.label}</span>
      {item.keys && (
        <span aria-hidden className="ps-4 text-(--btn-muted)">
          <Keys keys={item.keys} />
        </span>
      )}
      {end}
    </>
  );
  return item.href && !item.disabled ? (
    <a {...shared} href={item.href}>
      {inside}
    </a>
  ) : (
    <div {...shared}>{inside}</div>
  );
}

/** Arrow keys, letters, Enter and Space in a list of rows. */
export function useMenuKeys() {
  const type = useTypeahead();
  return (event: KeyboardEvent<HTMLElement>) => {
    const rows = [...event.currentTarget.querySelectorAll<HTMLElement>("[data-item]")];
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      event.stopPropagation();
      (event.target as HTMLElement).click();
    } else if (!/Left|Right/.test(event.key) && rove(event) === null) type(event, rows);
  };
}
