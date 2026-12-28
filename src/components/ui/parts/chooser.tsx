"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { autofill } from "@/lib/autofill";
import { useFadeAway } from "@/hooks/use-fade-away";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { useStill } from "./button-parts";
import { dress } from "./dress";
import { typed } from "./field-parts";
import { popupShape, usePopup } from "./popup";
import { CheckIcon, SearchIcon } from "./signs";

export type Choosable = {
  value: string;
  label: string;
  /** Other words it can be found by. */
  words?: string;
  /** The heading it stands under. Those of one group stand together. */
  group?: string;
  disabled?: boolean;
};

const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

/** A button, and a list to choose one from, which can be searched. The focus stays in one place, and the arrow keys move a mark. */
export function Chooser<Item extends Choosable>({
  items,
  value,
  onPick,
  label,
  search = false,
  empty = "Nothing fits that",
  row,
  side,
  head,
  foot,
  onKey,
  trigger,
  looks,
  className,
}: {
  items: readonly Item[];
  value?: string;
  onPick: (value: string) => void;
  /** What is chosen, for screen readers. */
  label: string;
  /** What the search field says. Left out, there is none. */
  search?: string | false;
  empty?: ReactNode;
  /** Draws one of them. */
  row: (item: Item, on: boolean) => ReactNode;
  /** Something to press in a row, beside what is chosen. A list cannot hold buttons, so it then is a grid. */
  side?: (item: Item, close: () => void) => ReactNode;
  /** Stands over the list. */
  head?: ReactNode;
  /** Stands under the list. */
  foot?: (close: () => void) => ReactNode;
  /** More keys. It says yes when it took one. */
  onKey?: (event: KeyboardEvent, item: Item | undefined, close: () => void) => boolean;
  /** Draws the button that opens it. */
  trigger: (props: {
    "aria-haspopup": "dialog";
    "aria-expanded": boolean;
    "aria-controls"?: string;
    onClick: () => void;
    onKeyDown: (event: KeyboardEvent) => void;
  }) => ReactNode;
  looks: Look;
  className?: string;
}) {
  const id = useId();
  const anchor = useRef<HTMLSpanElement>(null);
  const float = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [at, setAt] = useState(0);
  const still = useStill(looks.motion);
  useFadeAway(float, open);
  usePopup(anchor, float, { open, onClose: () => setOpen(false), align: "start", gap: 4 });
  const asked = plain(text.trim());
  const shown = asked ? items.filter((item) => plain(`${item.label} ${item.words ?? ""}`).includes(asked)) : items;
  const near = Math.max(0, Math.min(at, shown.length - 1));
  useEffect(() => {
    if (open) float.current?.querySelector<HTMLElement>("[data-first]")?.focus({ preventScroll: true });
  }, [open]);
  useEffect(() => {
    if (open) float.current?.querySelector(`[id="${id}-${near}"]`)?.scrollIntoView({ block: "nearest" });
  }, [open, near, id]);
  const close = () => {
    setOpen(false);
    document.getElementById(`${id}-by`)?.querySelector("button")?.focus({ preventScroll: true });
  };
  const show = () => {
    setText("");
    setAt(
      Math.max(
        0,
        items.findIndex((item) => item.value === value),
      ),
    );
    setOpen(true);
  };
  const pick = (item: Item | undefined) => {
    if (!item || item.disabled) return;
    close();
    if (item.value !== value) onPick(item.value);
  };
  const keys = (event: KeyboardEvent) => {
    if (event.nativeEvent.isComposing || onKey?.(event, shown[near], close)) return;
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (step && shown.length) setAt((near + step + shown.length) % shown.length);
    else if (event.key === "Home" && !search) setAt(0);
    else if (event.key === "End" && !search) setAt(shown.length - 1);
    else if (event.key === "Enter" || (event.key === " " && !search)) pick(shown[near]);
    else return;
    event.preventDefault();
  };
  const list = {
    "aria-controls": `${id}-list`,
    "aria-activedescendant": shown.length ? `${id}-${near}` : undefined,
    onKeyDown: keys,
  };
  return (
    <>
      <span ref={anchor} id={`${id}-by`} className="flex max-w-full min-w-0">
        {trigger({
          "aria-haspopup": "dialog",
          "aria-expanded": open,
          "aria-controls": open ? id : undefined,
          onClick: () => (open ? close() : show()),
          onKeyDown: (event) => {
            if (event.key !== "ArrowDown" || open) return;
            event.preventDefault();
            show();
          },
        })}
      </span>
      {open && (
        <div
          ref={float}
          id={id}
          popover="manual"
          role="dialog"
          aria-label={label}
          tabIndex={-1}
          {...dress(
            looks,
            popupShape(still),
            "max-h-[min(28rem,var(--room))] w-72 max-w-[calc(100vw-1rem)] flex-col overflow-hidden text-sm open:flex",
            className,
          )}
        >
          {search && (
            <div className="flex h-10 shrink-0 items-center gap-2.5 border-b border-(--btn-line) px-3.5">
              <SearchIcon className="size-4 shrink-0 text-(--btn-muted)" />
              <input
                {...autofill()}
                data-first=""
                type="text"
                role="combobox"
                aria-haspopup={side ? "grid" : "listbox"}
                aria-expanded
                aria-autocomplete="list"
                aria-label={search}
                placeholder={search}
                value={text}
                {...list}
                onChange={(event) => {
                  setText(event.target.value);
                  setAt(0);
                }}
                className={cn(typed, "h-full flex-1")}
              />
            </div>
          )}
          {head}
          <div
            id={`${id}-list`}
            role={side ? "grid" : "listbox"}
            aria-label={label}
            {...(!search && { "data-first": "", tabIndex: 0, ...list, "aria-controls": undefined })}
            className="min-h-0 flex-1 overflow-y-auto p-1 outline-none [scrollbar-width:thin]"
          >
            {shown.map((item, index) => (
              <div key={item.value} role="presentation">
                {item.group && item.group !== shown[index - 1]?.group && (
                  <p role="presentation" className="px-2.5 pt-2 pb-1 text-[0.75rem] text-(--btn-muted)">
                    {item.group}
                  </p>
                )}
                <div
                  role={side && "row"}
                  className={cn(
                    "flex items-center gap-1 rounded-[min(0.5rem,var(--btn-corner))] pe-1.5",
                    index === near && "bg-(--btn-soft)",
                  )}
                  onPointerMove={() => index !== near && setAt(index)}
                >
                  <div
                    id={`${id}-${index}`}
                    role={side ? "gridcell" : "option"}
                    aria-selected={item.value === value}
                    aria-disabled={item.disabled || undefined}
                    onClick={() => pick(item)}
                    className={cn(
                      "flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 py-1.5 ps-2.5 pe-1",
                      item.disabled && "cursor-default opacity-50",
                    )}
                  >
                    {row(item, item.value === value)}
                    <CheckIcon
                      aria-hidden
                      className={cn("ms-auto size-4 shrink-0", item.value !== value && "invisible")}
                    />
                  </div>
                  {side && (
                    <div role="gridcell" className="contents">
                      {side(item, close)}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
          {shown.length === 0 && (
            <p role="status" className="px-3.5 pt-2 pb-5 text-center text-(--btn-muted)">
              {empty}
            </p>
          )}
          {foot?.(close)}
        </div>
      )}
    </>
  );
}
