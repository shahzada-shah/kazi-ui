"use client";

import { useEffect, useRef, type ComponentProps, type ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { rove } from "@/lib/rove";
import { fact, lineInside, sizes, useStill } from "./parts/button-parts";
import type { ButtonSize } from "./parts/button-props";
import { dress } from "./parts/dress";

export type HotbarItem = {
  id: string;
  name: string;
  icon?: ReactNode;
  /** How many are left. */
  count?: number;
  /** How much of the wait before the next use is left, from 1 down to 0. */
  wait?: number;
  /** It cannot be used now. */
  disabled?: boolean;
};
export type HotbarProps = Omit<ComponentProps<"div">, "children" | "defaultValue"> &
  Look & {
    /** What is on it, from the left. `null` leaves a place empty. */
    items?: readonly (HotbarItem | null)[];
    /** What it is, for screen readers. */
    label?: string;
    /** The id of the one in use, when you keep it yourself. */
    value?: string;
    /** The one in use at the start. */
    defaultValue?: string;
    /** Runs with the one someone picks. */
    onValueChange?: (id: string) => void;
    /** The keys that pick them, in order. */
    keys?: readonly string[];
    /** The keys work on the whole page, and not only while the bar has the focus. */
    listens?: boolean;
    /** How large it is. */
    size?: ButtonSize;
  };

const NONE: readonly (HotbarItem | null)[] = [null, null, null, null];
const NUMBERS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"];

export function Hotbar({
  items = NONE,
  label = "Quick items",
  value,
  defaultValue,
  onValueChange,
  keys = NUMBERS,
  listens = false,
  size = "medium",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: HotbarProps) {
  const still = useStill(motion);
  const [kept, setKept] = useKept(value, defaultValue ?? "", onValueChange);
  const usable = (item: HotbarItem | null | undefined) => Boolean(item && !item.disabled && item.count !== 0);
  const first = items.find((item) => item?.id === kept && usable(item)) ?? items.find(usable);
  const pick = (key: string) => {
    const item = items[keys.findIndex((each) => each.toLowerCase() === key.toLowerCase())];
    if (!item || !usable(item)) return false;
    if (item.id !== kept) setKept(item.id);
    return true;
  };
  const press = useRef(pick);
  useEffect(() => {
    press.current = pick;
  });
  useEffect(() => {
    if (!listens) return;
    const heard = (event: globalThis.KeyboardEvent) => {
      // Someone who types a number in a field means the field.
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.repeat) return;
      if ((event.target as Element | null)?.closest?.("input, textarea, select, [contenteditable]")) return;
      if (press.current(event.key)) event.preventDefault();
    };
    window.addEventListener("keydown", heard);
    return () => window.removeEventListener("keydown", heard);
  }, [listens]);
  return (
    <div
      role="radiogroup"
      aria-label={label}
      {...props}
      onKeyDown={(event) => {
        props.onKeyDown?.(event);
        if (event.defaultPrevented) return;
        const next = rove(event);
        if (next) setKept(next);
        else if (!event.metaKey && !event.ctrlKey && !event.altKey && pick(event.key)) event.preventDefault();
      }}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "inline-flex max-w-full gap-1.5 overflow-x-auto text-sm [--cell:calc(var(--btn)*1.3)]",
        sizes[size],
      )}
    >
      {items.map((item, index) => {
        const shape =
          "relative grid size-(--cell) shrink-0 place-items-center rounded-[min(0.5rem,var(--btn-corner))] border";
        const key = keys[index] && (
          <span aria-hidden className={cn("absolute start-1 top-0.5 opacity-60", fact, "text-[0.625rem]")}>
            {keys[index]}
          </span>
        );
        if (!item)
          return (
            <span
              key={`empty${index}`}
              aria-hidden
              className={cn(shape, "border-dashed border-(--btn-line) text-(--btn-muted)")}
            >
              {key}
            </span>
          );
        const on = item.id === kept;
        const wait = Math.min(1, Math.max(0, item.wait ?? 0));
        return (
          <button
            key={item.id}
            type="button"
            role="radio"
            data-item={item.id}
            aria-checked={on}
            aria-label={`${item.name}${item.count === undefined ? "" : `, ${item.count}`}${wait > 0 ? ", not ready" : ""}`}
            aria-keyshortcuts={keys[index]}
            title={item.name}
            disabled={!usable(item)}
            tabIndex={item === first ? 0 : -1}
            onClick={() => !on && setKept(item.id)}
            className={cn(
              shape,
              "cursor-default overflow-hidden disabled:opacity-40",
              !still && "transition-colors duration-150",
              on
                ? "border-(--btn-solid) bg-(--btn-solid) text-(--btn-on)"
                : "border-(--btn-line) bg-(--btn-panel) text-(--btn-tone) hover:border-(--btn-faint)",
              lineInside,
            )}
          >
            {/* What is left of the wait. It sinks as it gets ready. */}
            <span
              aria-hidden
              className={cn(
                "absolute inset-x-0 bottom-0 bg-current opacity-20",
                !still && "transition-[height] duration-200 ease-linear",
              )}
              style={{ height: `${wait * 100}%` }}
            />
            {item.icon ? (
              <span aria-hidden className="grid place-items-center [&_svg]:size-[1.4em]">
                {item.icon}
              </span>
            ) : (
              <span aria-hidden className="max-w-full truncate px-1 text-xs">
                {item.name}
              </span>
            )}
            {key}
            {item.count !== undefined && (
              <span aria-hidden className={cn("absolute end-1 bottom-0.5", fact, "text-[0.6875rem]")}>
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
