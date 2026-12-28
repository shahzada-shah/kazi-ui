"use client";

import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import { DismissButton, useButton, useMenuTrigger, useOverlay, type PressEvent } from "react-aria";
import type { MenuTriggerState } from "react-stately";
import { useFloating } from "@/hooks/use-floating";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/cn";
import {
  isReachable,
  isSame,
  readSections,
  searchSections,
  startsWith,
  type DropdownItem,
  type DropdownItems,
  type DropdownMode,
  type Row,
  type Section,
} from "../dropdown-items";
import { DropdownList, type DropdownListProps } from "./dropdown-list";
import { speeds, type Check } from "./dropdown-parts";
import type { DropdownBaseProps, DropdownLabels, DropdownValue } from "./dropdown-props";
import { useFetched } from "./use-fetched";

const clock = () => performance.now();
const NO_ITEMS: DropdownItems = [];
/** With more options than this, reading the list takes longer than typing. */
const MANY = 10;
/** Letters typed closer together than this look for one word. */
const TYPING_MS = 600;
/** A second press sooner than this is a double-click, and not an answer to a question. */
const DOUBLE_MS = 350;

/** What a dropdown that opens in another way can change. */
type Changes = {
  /** Always open. */
  plain?: boolean;
  /** The text box is outside of the list. */
  outside?: boolean;
  /** Every row there is, and the ones to show for what was typed. */
  read?: (top: Section[], typed: string) => { every: Row[]; sections: Section[] };
  /** Asked before a row is picked. True means it was dealt with. */
  before?: (row: Row) => boolean;
  /** Runs as it opens. */
  onReveal?: () => void;
  /** Takes the focus back when it closes, in place of the button. */
  home?: RefObject<HTMLElement | null>;
  /** Keeps what was typed after something is picked. */
  onPicked?: () => void;
};

export function useDropdown<Mode extends DropdownMode>(
  {
    items = NO_ITEMS,
    mode: givenMode,
    value,
    defaultValue,
    onValueChange,
    onAction,
    onOpenChange,
    search,
    onCreate,
    checkMotion = "draw",
    checkSpeed = "normal",
    max,
    header,
    known,
    disabled = false,
    motion,
  }: DropdownBaseProps<Mode>,
  words: DropdownLabels,
  { plain = false, outside = false, read, before, onReveal, home: homeRef, onPicked }: Changes = {},
) {
  const mode: DropdownMode = givenMode ?? "single";
  const actions = mode === "actions";
  const several = mode === "multiple";
  const reduced = useReducedMotion();
  const still = reduced || motion === "none";
  const check: Check = {
    kind: still ? "none" : checkMotion,
    time: typeof checkSpeed === "number" ? Math.max(0, Math.min(checkSpeed, 800)) : speeds[checkSpeed],
  };
  const base = useId();

  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const view = useRef<HTMLDivElement>(null);

  /* ---------- What is in it ---------- */

  const [open, setOpen] = useState(false);
  /** Counts the times it opened, so each one starts fresh. Nothing is drawn before the first. */
  const [opened, setOpened] = useState(plain ? 1 : 0);
  const [start, setStart] = useState<"first" | "last" | "none">("none");
  const [query, setQuery] = useState("");

  const source = typeof items === "function" ? items : null;
  const fetched = useFetched(source, query, open || plain);
  const given = typeof items === "function" ? fetched.items : items;
  const waiting = Boolean(source) && fetched.loading;
  const broken = Boolean(source) && fetched.failed && !waiting;
  const top = readSections(given);
  const typed = query.trim();
  // What a source sends back has been searched already.
  const { every, sections } = read?.(top, source ? "" : query) ?? {
    every: top.flatMap(({ rows }) => rows),
    sections: source ? top : searchSections(top, query),
  };

  const searches = outside || (search ?? (Boolean(source) || (!actions && every.length > MANY) || Boolean(onCreate)));
  const canCreate =
    Boolean(onCreate) && Boolean(typed) && !waiting && !every.some(({ item }) => isSame(item.label, typed));
  const creating: Row | undefined = canCreate
    ? { key: "/create", value: typed, single: false, create: true, item: { label: words.create(typed) } }
    : undefined;
  const count = sections.reduce((sum, { rows }) => sum + rows.length, creating ? 1 : 0);

  /* ---------- What is picked ---------- */

  const [kept, setKept] = useState<string | string[] | null>(defaultValue ?? (several ? [] : null));
  const saved: string | string[] | null = value === undefined ? kept : value;
  const picked = Array.isArray(saved) ? saved : saved ? [saved] : [];
  // Something picked from a fetched list keeps its name once the list shows others.
  const [met, setMet] = useState<DropdownItem[]>([]);
  const named = (each: string): DropdownItem =>
    every.find((row) => row.value === each)?.item ??
    [...met, ...(known ?? [])].find((item) => (item.value ?? item.label) === each) ?? { label: each };
  // Picking all or none at once runs down the list.
  const [together, setTogether] = useState(false);
  const full = max !== undefined && picked.length >= max;

  function change(next: string | string[] | null) {
    setKept(next);
    onValueChange?.(next as DropdownValue<Mode>);
  }
  const clear = () => change(several ? [] : null);

  /* ---------- Opening and closing ---------- */

  const [asking, setAsking] = useState<string | null>(null);
  const asked = useRef(0);
  /** Moving with the keys shows a thin line on what opens it. Pressing does not. */
  const [keys, setKeys] = useState(false);

  function reveal(from: "first" | "last" | "none" = "none", keep = false) {
    if (disabled || open || plain) return;
    setOpened(opened + 1);
    setStart(from);
    setOpen(true);
    if (!keep) setQuery("");
    setAsking(null);
    onReveal?.();
    onOpenChange?.(true);
    if (source && fetched.failed) fetched.retry();
  }

  function close(refocus = false) {
    if (refocus && panel.current?.contains(document.activeElement))
      (homeRef ?? trigger).current?.focus({ preventScroll: true });
    setOpen(false);
    setAsking(null);
    onOpenChange?.(false);
  }

  /* ---------- Picking ---------- */

  function create() {
    const made = onCreate?.(typed);
    setQuery("");
    onPicked?.();
    if (made === undefined) return;
    setMet((now) => [...now, { label: typed, value: made }]);
    if (several) {
      if (!full) change([...picked, made]);
    } else {
      change(made);
      close(true);
    }
  }

  function choose(row: Row) {
    const { item } = row;
    setTogether(false);
    if (disabled || item.disabled) return;
    if (row.create) return create();
    if (before?.(row)) return;
    if (item.confirm) {
      const now = clock();
      if (asking !== row.key) {
        asked.current = now;
        return setAsking(row.key);
      }
      if (now - asked.current < DOUBLE_MS) return;
      setAsking(null);
    }
    if (actions) {
      // A setting stays, so its check can be seen.
      if (item.checked === undefined) close(true);
      item.onSelect?.();
      onAction?.(row.value);
      return;
    }
    if (source) setMet((now) => [...now.filter((each) => (each.value ?? each.label) !== row.value), item]);
    if (several) {
      const on = picked.includes(row.value);
      if (!on && full) return;
      change(on ? picked.filter((each) => each !== row.value) : [...picked, row.value]);
      onPicked?.();
      item.onSelect?.();
      return;
    }
    onPicked?.();
    if (row.value !== saved) change(row.value);
    item.onSelect?.();
    close(true);
  }

  function chooseMany(values: string[]) {
    const next = [...new Set(values)].slice(0, max);
    if (next.length !== picked.length || next.some((each) => !picked.includes(each))) change(next);
  }

  const list: DropdownListProps = {
    name: words.more,
    words,
    mode,
    sections: broken ? [] : sections,
    creating,
    picked,
    max,
    onChoose: choose,
    onChooseMany: chooseMany,
    pickable: every.filter(({ item }) => !item.disabled),
    query,
    onQuery: setQuery,
    search: searches ? { input } : undefined,
    start,
    plain,
    steady: Boolean(source),
    waiting,
    failed: broken,
    onRetry: fetched.retry,
    asking,
    onAsk: setAsking,
    check,
    together,
    onTogether: () => setTogether(true),
    still,
    header,
    view,
    onKey(event) {
      if (event.key === "Tab" && !plain) {
        // It goes on from what opened the list. The step itself is the browser's.
        close(true);
        event.stopPropagation();
      }
      if (event.key !== "Escape" || !plain || !query) return false;
      setQuery("");
      return true;
    },
  };

  return {
    ...{
      base,
      trigger,
      panel,
      input,
      view,
      mode,
      actions,
      several,
      still,
      disabled,
      source,
      waiting,
      every,
      count,
      searches,
      typed,
      query,
      setQuery,
    },
    ...{ picked, saved, named, full, change, clear, open, opened, reveal, close, keys, setKeys, list },
  };
}

export type DropdownState = ReturnType<typeof useDropdown>;

/* ---------- What opens it ---------- */

/** Makes a button open the list, for a mouse, a finger, the keys and a screen reader. */
export function useOpener(
  {
    trigger,
    actions,
    several,
    searches,
    disabled,
    open,
    reveal,
    close,
    every,
    picked,
    change,
    clear,
    base,
    setKeys,
  }: DropdownState,
  clearable = false,
) {
  const state = {
    isOpen: open,
    open: (from: string | null) => reveal((from as "first" | null) ?? "none"),
    toggle: (from: string | null) => (open ? close(true) : reveal((from as "first" | null) ?? "none")),
    close: () => close(true),
    focusStrategy: null,
  } as unknown as MenuTriggerState;
  const { menuTriggerProps } = useMenuTrigger(
    { type: actions ? "menu" : "listbox", isDisabled: disabled },
    state,
    trigger,
  );
  const { buttonProps } = useButton(
    {
      ...menuTriggerProps,
      isDisabled: disabled,
      onPressStart(event: PressEvent) {
        if (open && event.pointerType !== "touch") close(true);
        else menuTriggerProps.onPressStart?.(event);
      },
    },
    trigger,
  );

  const typing = useRef({ text: "", at: 0 });

  /** Letters pick the option that starts with them, as they do in a browser's own list. */
  function find(event: KeyboardEvent) {
    const letter = event.key;
    const before = event.timeStamp - typing.current.at > TYPING_MS ? "" : typing.current.text;
    // The same letter again goes to the next one.
    const text = before === letter ? letter : before + letter;
    typing.current = { text, at: event.timeStamp };
    const rows = every.filter((row) => isReachable(row) && !row.item.disabled && !row.item.confirm);
    const now = rows.findIndex(({ value }) => value === picked[0]);
    const from = text.length === 1 ? now + 1 : Math.max(now, 0);
    const found = [...rows.slice(from), ...rows.slice(0, from)].find(({ item }) => startsWith(item.label, text));
    if (found && found.value !== picked[0]) change(found.value);
  }

  return {
    ...buttonProps,
    ref: trigger,
    type: "button" as const,
    disabled,
    "aria-controls": open ? `${base}-panel` : undefined,
    onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
      setKeys(true);
      const letter = event.key.length === 1 && event.key !== " " && !event.metaKey && !event.ctrlKey && !event.altKey;
      if ((event.key === "Backspace" || event.key === "Delete") && clearable && picked.length) clear();
      else if (letter && !actions && !several && !searches) find(event);
      else return buttonProps.onKeyDown?.(event);
      event.preventDefault();
    },
  };
}

/** Where the list comes up, above everything else on the page. */
export function DropdownPanel({
  state: { base, panel: panelRef, input, view, open, opened, close, still, disabled, searches, list },
  from,
  align = "start",
  gap,
  matchWidth = false,
  showing = open,
  within = [],
  children,
}: {
  state: DropdownState;
  /** What it hangs from. */
  from: () => DOMRect | undefined;
  align?: "start" | "end";
  gap?: number;
  matchWidth?: boolean;
  showing?: boolean;
  /** Places outside of it that belong to it, so a press there does not close it. */
  within?: RefObject<HTMLElement | null>[];
  children?: ReactNode;
}) {
  useFloating(panelRef, showing, { from, align, gap, matchWidth, onLost: () => close() });
  // The search box takes the keys if there is one. If not, the list takes them itself.
  useLayoutEffect(() => {
    if (open && searches) input.current?.focus({ preventScroll: true });
  }, [open, opened, searches, input]);
  const { overlayProps } = useOverlay(
    {
      isOpen: open && !disabled,
      onClose: () => close(true),
      isDismissable: true,
      shouldCloseOnBlur: true,
      shouldCloseOnInteractOutside: (element) => !within.some(({ current }) => current?.contains(element)),
    },
    panelRef,
  );

  return (
    <div
      {...overlayProps}
      ref={panelRef}
      id={`${base}-panel`}
      popover="manual"
      inert={!showing}
      // Pressing a place that is not a row, such as a heading, leaves the focus where it is.
      onMouseDown={(event) =>
        event.target !== input.current && !view.current?.contains(event.target as Node) && event.preventDefault()
      }
      onContextMenu={(event) => event.preventDefault()}
      className={cn(
        surface,
        "fixed inset-auto m-0 hidden max-h-(--room) max-w-[min(22rem,calc(100vw-1rem))] p-0 whitespace-normal select-none open:flex",
        !matchWidth && "w-max min-w-52",
        "data-[side=bottom]:origin-top data-[side=top]:origin-bottom",
        !still &&
          "scale-[0.97] opacity-0 transition-[opacity,scale,display,overlay] transition-discrete duration-110 ease-out open:scale-100 open:opacity-100 open:duration-200 open:ease-[cubic-bezier(0.22,1,0.36,1)] starting:open:scale-[0.97] starting:open:opacity-0",
      )}
    >
      {opened > 0 && (
        <div key={opened} className="contents">
          {children ?? <DropdownList {...list} />}
          {/* A way out for a screen reader on a phone, which has no Escape. */}
          <DismissButton onDismiss={() => close(true)} />
        </div>
      )}
    </div>
  );
}

export const surface =
  "kazi-see flex flex-col overflow-hidden rounded-(--drop-corner-out) border border-(--drop-line-strong) bg-(--see) text-(--drop-text) [--fill:var(--drop-float)]";
