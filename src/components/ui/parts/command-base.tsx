"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { autofill } from "@/lib/autofill";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { isReachable, readSections, searchSections, type DropdownItem, type Row } from "../dropdown-items";
import { Spinner } from "./button-parts";
import { DialogBase } from "./dialog-base";
import { typed } from "./field-parts";
import { SearchIcon } from "./signs";
import { Keys } from "./tooltip-parts";

export type CommandItem = Omit<DropdownItem, "checked" | "confirm" | "detail"> & {
  /** The keys that do the same, such as `⌘N`. They are only shown. */
  keys?: string;
};
export type CommandGroup = { heading?: string; items: readonly CommandItem[] };

export type CommandBaseProps = Look & {
  /** What can be done: commands, or groups of them. */
  items?: readonly (CommandItem | CommandGroup)[];
  /** What opens it, besides the keys. */
  trigger?: ReactElement;
  /** The letter that opens it, together with Command or Control. */
  shortcut?: string | false;
  /** Whether it is open, when you keep that yourself. */
  open?: boolean;
  /** Runs when it opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Runs with the value of the command someone chose. */
  onAction?: (value: string) => void;
  /** What it is, for screen readers. */
  label?: string;
  /** What the empty field says. */
  placeholder?: string;
  /** What it says when nothing fits. */
  empty?: string;
  /** A few quiet words at the foot. */
  note?: ReactNode;
  /** Your own classes for the panel. */
  className?: string;
  /** Styles of your own, on the outer element. */
  style?: React.CSSProperties;
};

/** A field that searches a list of things to do. The focus stays in the field, and the arrow keys go through the list. */
export function CommandBase({
  items = [],
  trigger,
  shortcut = "k",
  open: given,
  onOpenChange,
  onAction,
  label = "Commands",
  placeholder = "What do you want to do?",
  empty = "Nothing fits that",
  note,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  run,
  crumbs,
  onBack,
  page = "",
  status,
}: CommandBaseProps & {
  /** Runs in place of the command itself. When it says no, the palette stays. */
  run?: (item: CommandItem) => boolean;
  /** Shown before the field. */
  crumbs?: ReactNode;
  /** Runs on Backspace in an empty field. */
  onBack?: () => void;
  /** Starts over when it changes. */
  page?: string;
  /** What a command is busy with, or what went wrong. */
  status?: { value: string; failed?: string };
}) {
  const id = useId();
  const [open, setOpen] = useKept(given, false, onOpenChange);
  const looks = { accent, theme, motion, corners };
  const flip = useRef(() => {});
  useEffect(() => void (flip.current = () => setOpen(!open)));
  useEffect(() => {
    if (!shortcut) return;
    const press = (event: globalThis.KeyboardEvent) => {
      if (
        !(event.metaKey || event.ctrlKey) ||
        event.shiftKey ||
        event.altKey ||
        event.key.toLowerCase() !== shortcut.toLowerCase()
      )
        return;
      event.preventDefault();
      flip.current();
    };
    document.addEventListener("keydown", press);
    return () => document.removeEventListener("keydown", press);
  }, [shortcut]);
  return (
    <>
      <DialogBase
        {...looks}
        bare
        trigger={trigger}
        open={open}
        onOpenChange={setOpen}
        aria-label={label}
        size="medium"
        enterSpeed="fast"
        enterMotion="grow"
        note={note}
        className={cn("mt-[max(1rem,12vh)]! max-w-[36rem]", className)}
        style={style}
      >
        {(close) => (
          <Search
            key={page}
            {...{ id, items, label, placeholder, empty, crumbs, onBack, status }}
            onRun={(item) => {
              if (run && !run(item)) return;
              item.onSelect?.();
              onAction?.(item.value ?? item.label);
              close();
            }}
          />
        )}
      </DialogBase>
      {!trigger && <span data-kazi="" hidden />}
    </>
  );
}

type SearchProps = Required<Pick<CommandBaseProps, "items" | "label" | "placeholder" | "empty">> & {
  id: string;
  crumbs?: ReactNode;
  onBack?: () => void;
  status?: { value: string; failed?: string };
  onRun: (item: CommandItem) => void;
};

function Search({ id, items, label, placeholder, empty, crumbs, onBack, status, onRun }: SearchProps) {
  const [text, setText] = useState("");
  const [current, setCurrent] = useState<string | null>(null);
  const list = useRef<HTMLDivElement>(null);
  const sections = useMemo(() => searchSections(readSections(items), text), [items, text]);
  const rows = sections.flatMap((section) => section.rows).filter(isReachable);
  const at = Math.max(
    0,
    rows.findIndex(({ key }) => key === current),
  );
  const active = rows[at] as Row | undefined;
  const busy = status && !status.failed;
  const place = (row: Row) => `${id}-${row.key.replace(/\W+/g, "-")}`;

  const go = (to: number) => {
    const row = rows[(to + rows.length) % rows.length];
    if (!row) return;
    setCurrent(row.key);
    requestAnimationFrame(() => document.getElementById(place(row))?.scrollIntoView({ block: "nearest" }));
  };
  const press = (row?: Row) => {
    if (!row || row.item.disabled || busy) return;
    if (row.item.href) document.getElementById(place(row))?.querySelector("a")?.click();
    onRun(row.item);
  };
  function keys(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    const act = {
      ArrowDown: () => go(at + 1),
      ArrowUp: () => go(at - 1),
      Home: () => go(0),
      End: () => go(rows.length - 1),
      Enter: () => press(active),
      ...(text === "" && onBack && { Backspace: onBack }),
    }[event.key];
    if (!act || (/Home|End/.test(event.key) && text)) return;
    event.preventDefault();
    act();
  }
  return (
    <>
      <div className="flex h-12 shrink-0 items-center gap-2.5 border-b border-(--btn-line) px-4">
        {crumbs ?? <SearchIcon className="size-4.5 shrink-0 text-(--btn-muted)" />}
        <input
          {...autofill()}
          autoFocus
          type="text"
          role="combobox"
          aria-label={label}
          aria-expanded
          aria-controls={`${id}-list`}
          aria-activedescendant={active ? place(active) : undefined}
          aria-autocomplete="list"
          spellCheck={false}
          placeholder={placeholder}
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setCurrent(null);
          }}
          onKeyDown={keys}
          className={cn(typed, "h-full flex-1 text-[0.9375rem]")}
        />
        <span className="text-(--btn-muted) pointer-coarse:hidden">
          <Keys keys="Esc" />
        </span>
      </div>
      <div
        ref={list}
        id={`${id}-list`}
        role="listbox"
        aria-label={label}
        className="max-h-[min(22rem,50dvh)] min-h-0 overflow-y-auto overscroll-contain p-1.5 text-sm [scrollbar-width:thin]"
      >
        {sections.map((section, index) => (
          <div
            key={section.heading ?? index}
            role="group"
            aria-labelledby={section.heading ? `${id}-${index}` : undefined}
            aria-label={section.heading ? undefined : label}
            className={cn(
              index > 0 && "mt-1.5",
              index > 0 && !section.heading && "border-t border-(--btn-line) pt-1.5",
            )}
          >
            {section.heading && (
              <p
                id={`${id}-${index}`}
                role="presentation"
                className="px-2.5 pt-1.5 pb-1 text-[0.75rem] font-medium text-(--btn-muted)"
              >
                {section.heading}
              </p>
            )}
            {section.rows.map((row) => {
              const { item, key } = row;
              const { keys: shown } = item as CommandItem;
              const on = active?.key === key;
              const off = Boolean(item.disabled);
              const working = status?.value === row.value;
              const hint =
                (working && status.failed) || (typeof item.disabled === "string" ? item.disabled : item.description);
              return (
                <div
                  key={key}
                  id={place(row)}
                  role="option"
                  aria-selected={on}
                  aria-disabled={off || undefined}
                  onPointerMove={() => !off && !on && setCurrent(key)}
                  onClick={() => !off && press(row)}
                  className={cn(
                    "flex min-h-9 scroll-my-8 items-center gap-2.5 rounded-[min(0.5rem,var(--btn-corner))] px-2.5 py-1.5 [&_svg]:size-4 [&_svg]:shrink-0",
                    off ? "opacity-50" : "cursor-pointer",
                    on && "bg-(--btn-soft)",
                    item.danger && "text-(--btn-red)",
                  )}
                >
                  {working && busy ? (
                    <Spinner />
                  ) : (
                    item.icon && (
                      <span aria-hidden className={cn("flex", !item.danger && "text-(--btn-muted)")}>
                        {item.icon}
                      </span>
                    )
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">
                      {item.href ? (
                        <a
                          href={item.href}
                          tabIndex={-1}
                          className="text-inherit no-underline"
                          onClick={(event) => event.stopPropagation()}
                        >
                          <Matched row={row} />
                        </a>
                      ) : (
                        <Matched row={row} />
                      )}
                    </span>
                    {hint && (
                      <span
                        className={cn(
                          "block text-[0.8125rem] leading-snug",
                          working && status.failed ? "text-(--btn-red)" : "text-(--btn-muted)",
                        )}
                      >
                        {hint}
                      </span>
                    )}
                  </span>
                  {shown && (
                    <span className="text-(--btn-muted)">
                      <Keys keys={shown} />
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        ))}
        {rows.length === 0 && sections.length === 0 && (
          <p className="px-2.5 py-8 text-center text-(--btn-muted)">{empty}</p>
        )}
      </div>
      <span data-kazi="" role="status" className="sr-only">
        {status?.failed ?? (busy ? "Working" : text && `${rows.length} found`)}
      </span>
    </>
  );
}

/** The letters someone typed stand out in what was found. */
function Matched({ row: { item, match } }: { row: Row }) {
  if (!match) return item.label;
  return (
    <>
      {item.label.slice(0, match[0])}
      <span className="font-semibold">{item.label.slice(...match)}</span>
      {item.label.slice(match[1])}
    </>
  );
}
