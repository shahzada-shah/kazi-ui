"use client";

import { useEffect, useId, useLayoutEffect, useRef, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";
import { line, useStill } from "./button-parts";

export type WheelItem = { label: string; value?: string; disabled?: boolean };
export type WheelProps = {
  /** What it sets, for screen readers. */
  label: string;
  items: readonly (string | WheelItem)[];
  value: string | null;
  onPick: (value: string) => void;
  /** How many rows show. An odd number has one in the middle. */
  rows?: number;
  disabled?: boolean;
  still?: boolean;
  className?: string;
};

export const readWheel = (items: WheelProps["items"]) =>
  items.map((item) =>
    typeof item === "string" ? { label: item, value: item } : { ...item, value: item.value ?? item.label },
  );

/** A list that turns until the picked row is in the middle. The scrolling is the browser's own. */
export function Wheel({ label, items, value, onPick, rows = 5, disabled, still: quiet, className }: WheelProps) {
  const id = useId();
  const list = readWheel(items);
  const box = useRef<HTMLDivElement>(null);
  const still = useStill(quiet ? "none" : undefined);
  const typed = useRef({ text: "", at: 0 });
  const at = list.findIndex((item) => item.value === value);
  const own = useRef(false);
  const rest = useRef<ReturnType<typeof setTimeout>>(undefined);
  const tall = () => (box.current?.firstElementChild?.nextElementSibling as HTMLElement | null)?.offsetHeight || 1;

  const seen = useRef(false);
  useLayoutEffect(() => {
    const element = box.current;
    if (!element || at < 0) return;
    const top = at * tall();
    if (Math.abs(element.scrollTop - top) > 1) {
      own.current = seen.current && !still;
      element.scrollTo?.({ top, behavior: seen.current && !still ? "smooth" : "instant" });
    }
    seen.current = true;
  }, [at, still]);
  useEffect(() => () => clearTimeout(rest.current), []);

  const pick = (index: number, way = 1) => {
    let to = Math.max(0, Math.min(list.length - 1, index));
    while (list[to]?.disabled) to += way;
    if (list[to] && list[to].value !== value) onPick(list[to].value);
  };
  function keys(event: KeyboardEvent<HTMLDivElement>) {
    const act = {
      ArrowDown: () => pick(at + 1),
      ArrowUp: () => pick(at - 1, -1),
      Home: () => pick(0),
      End: () => pick(list.length - 1, -1),
      PageDown: () => pick(at + rows - 1),
      PageUp: () => pick(at - rows + 1, -1),
    }[event.key];
    if (act) {
      event.preventDefault();
      return act();
    }
    // The rows take no focus, so letters are looked up here.
    const from = Math.max(0, at);
    const turned = [...list.slice(from + 1), ...list.slice(0, from + 1)];
    if (event.key.length === 1 && !event.metaKey && !event.ctrlKey) {
      const goes = event.timeStamp - typed.current.at < 600;
      typed.current = { text: (goes ? typed.current.text : "") + event.key.toLowerCase(), at: event.timeStamp };
      const fits = (item: (typeof list)[number]) =>
        !item.disabled && item.label.toLowerCase().startsWith(typed.current.text);
      // While someone goes on typing, the row they are on may still be the one.
      const found = goes && list[at] && fits(list[at]) ? list[at] : turned.find(fits);
      if (found && found.value !== value) onPick(found.value);
    }
  }
  const pad = `calc((${rows} - 1) / 2 * var(--row))`;
  return (
    <div
      className={cn("relative min-w-0 [--row:2.25rem] pointer-coarse:[--row:2.5rem]", className)}
      style={{ height: `calc(${rows} * var(--row))` }}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-1 top-1/2 h-(--row) -translate-y-1/2 rounded-[min(0.5rem,var(--btn-corner))] bg-(--btn-soft)"
      />
      <div
        ref={box}
        role="listbox"
        tabIndex={disabled ? -1 : 0}
        aria-label={label}
        aria-disabled={disabled || undefined}
        aria-activedescendant={at >= 0 ? `${id}-${at}` : undefined}
        onKeyDown={disabled ? undefined : keys}
        onScroll={(event) => {
          const element = event.currentTarget;
          clearTimeout(rest.current);
          rest.current = setTimeout(() => {
            // Our own way there is not a pick.
            if (own.current) return void (own.current = false);
            const to = Math.round(element.scrollTop / tall());
            if (list[to]?.disabled) element.scrollTo?.({ top: Math.max(0, at) * tall(), behavior: "smooth" });
            else pick(to);
          }, 110);
        }}
        className={cn(
          "relative h-full snap-y snap-mandatory overflow-y-auto overscroll-contain rounded-[min(0.625rem,var(--btn-corner))] text-center tabular-nums [scrollbar-width:none] [mask-image:linear-gradient(transparent,black_35%,black_65%,transparent)] [&::-webkit-scrollbar]:hidden",
          line,
          disabled && "overflow-hidden",
        )}
      >
        <div aria-hidden style={{ height: pad }} />
        {list.map((item, index) => (
          <div
            key={item.value}
            id={`${id}-${index}`}
            role="option"
            aria-selected={index === at}
            aria-disabled={item.disabled || undefined}
            onClick={() => !disabled && !item.disabled && pick(index)}
            className={cn(
              "flex h-(--row) cursor-pointer snap-center items-center justify-center truncate px-3 select-none",
              !still && "transition-colors duration-150",
              index === at ? "font-medium text-(--btn-tone)" : "text-(--btn-muted)",
              item.disabled && "cursor-default line-through opacity-50",
            )}
          >
            {item.label}
          </div>
        ))}
        <div aria-hidden style={{ height: pad }} />
      </div>
    </div>
  );
}
