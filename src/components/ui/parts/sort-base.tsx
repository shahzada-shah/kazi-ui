"use client";

import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Button } from "../button";
import { lineInside, useStill } from "./button-parts";
import type { ButtonSize } from "./button-props";
import { ArrowDownIcon, ArrowUpIcon, CheckIcon, GripIcon } from "./signs";
import { dress, panel } from "./dress";

export type SortableItem = {
  id: string;
  /** What it is called. */
  label: string;
  /** A quieter line under it. */
  hint?: ReactNode;
  icon?: ReactNode;
  /** Something at the end, such as a Badge. */
  end?: ReactNode;
};

export type SortBaseProps = Omit<ComponentProps<"ol">, "children" | "defaultValue"> &
  Look & {
    /** The rows in their order, when you keep it yourself. */
    value?: readonly SortableItem[];
    /** The rows at the start. */
    defaultValue?: readonly SortableItem[];
    /** Runs with every row in its new order, once a row is put down. */
    onValueChange?: (items: readonly SortableItem[]) => void;
    /** What the rows have in common, for screen readers. */
    label?: string;
    /** How large it is. */
    size?: ButtonSize;
    /** Shows the number of each row. */
    numbered?: boolean;
    /** Off: it can be seen, and not used. */
    disabled?: boolean;
  };

/** The list with one row at another place. */
export function moveItem(items: readonly SortableItem[], from: number, to: number): readonly SortableItem[] {
  const next = [...items];
  next.splice(Math.max(0, Math.min(to, next.length - 1)), 0, ...next.splice(from, 1));
  return next;
}

const NONE: readonly SortableItem[] = [];
const sizes = {
  small: "text-[0.8125rem] [--row:2.25rem]",
  medium: "text-sm [--row:2.75rem]",
  large: "text-[0.9375rem] [--row:3.25rem]",
};

export type SortParts = {
  /** The row in the hand, when it is kept outside. */
  held?: string | null;
  onHold?: (id: string | null, how: "pick" | "drop" | "cancel") => void;
  /** Runs with each step, before the row is put down. */
  onStep?: (items: readonly SortableItem[]) => void;
  /** Hears that a row went past the first or the last place. True when it went somewhere. */
  onEdge?: (id: string, way: 1 | -1) => boolean;
  /** A press on the handle. */
  onGrab?: (event: PointerEvent<HTMLButtonElement>, id: string) => void;
  empty?: ReactNode;
  /** Draws a row in place of its name and the line under it. */
  body?: (item: SortableItem, index: number) => ReactNode;
  /** Without a panel, for a list that stands in one. */
  bare?: boolean;
};

export function SortBase({
  value,
  defaultValue = NONE,
  onValueChange,
  label = "List",
  size = "medium",
  numbered = false,
  disabled = false,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  parts,
  ...props
}: SortBaseProps & { parts?: SortParts }) {
  const hint = useId();
  const looks = { accent, theme, motion, corners };
  const still = useStill(motion);
  const list = useRef<HTMLOListElement>(null);
  const [kept, setKept] = useKept(value, defaultValue, onValueChange);
  // While a row is in the hand its steps are only tried out.
  const [trial, setTrial] = useState<readonly SortableItem[] | null>(null);
  const [own, setOwn] = useState<string | null>(null);
  const [said, setSaid] = useState("");
  const items = trial ?? kept;
  const held = parts?.held !== undefined ? parts.held : own;
  const has = held !== null && items.some(({ id }) => id === held);

  const tops = useRef(new Map<string, number>());
  const order = items.map(({ id }) => id).join("\n");
  useLayoutEffect(() => {
    const next = new Map<string, number>();
    for (const row of list.current?.querySelectorAll<HTMLElement>("[data-sort]") ?? []) {
      const [id, top] = [row.dataset.sort!, row.offsetTop];
      const before = tops.current.get(id);
      next.set(id, top);
      if (!still && before !== undefined && before !== top)
        row.animate?.([{ translate: `0 ${before - top}px` }, { translate: "0 0" }], {
          duration: 200,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        });
    }
    tops.current = next;
  }, [order, still]);
  // The keyboard stays on the row in the hand, also when it went to another list.
  useLayoutEffect(() => {
    if (has)
      list.current
        ?.querySelector<HTMLElement>(`[data-sort="${CSS.escape(held!)}"] [data-grip]`)
        ?.focus({ preventScroll: true });
  }, [has, held, order]);

  const place = (rows: readonly SortableItem[], id: string) =>
    `${rows.findIndex((each) => each.id === id) + 1} of ${rows.length}`;
  const name = (id: string) => items.find((each) => each.id === id)?.label ?? "";
  function pick(id: string) {
    setOwn(id);
    if (!parts?.onStep) setTrial(kept);
    parts?.onHold?.(id, "pick");
    setSaid(`${name(id)} picked up, ${place(items, id)}`);
  }
  function put(done: boolean) {
    if (held === null) return;
    setSaid(done ? `${name(held)} put down, ${place(items, held)}` : `${name(held)} is back where it was`);
    if (done && trial && trial.some((each, index) => each !== kept[index])) setKept(trial);
    setTrial(null);
    setOwn(null);
    parts?.onHold?.(null, done ? "drop" : "cancel");
  }
  function step(id: string, to: number) {
    const at = items.findIndex((each) => each.id === id);
    if (to < 0 || to >= items.length) return void (parts?.onEdge?.(id, to < 0 ? -1 : 1) && setSaid(""));
    const next = moveItem(items, at, to);
    if (parts?.onStep) parts.onStep(next);
    else setTrial(next);
    setSaid(`${name(id)}, ${place(next, id)}`);
  }
  function keys(event: KeyboardEvent<HTMLElement>, id: string, index: number) {
    const act =
      held !== id
        ? undefined
        : {
            ArrowUp: () => step(id, index - 1),
            ArrowDown: () => step(id, index + 1),
            Home: () => step(id, 0),
            End: () => step(id, items.length - 1),
            Escape: () => put(false),
            Tab: () => put(true),
          }[event.key];
    if (!act) return;
    if (event.key !== "Tab") event.preventDefault();
    event.stopPropagation();
    act();
  }
  return (
    <>
      <ol
        aria-label={label}
        {...props}
        ref={list}
        {...dress(
          { ...looks, className, style },
          !parts?.bare && panel,
          "relative m-0 w-full min-w-0 list-none overflow-clip p-0 text-start",
          sizes[size],
          disabled && "opacity-50",
        )}
      >
        {items.length === 0 && (
          <li className="grid min-h-(--row) place-items-center px-4 text-(--btn-muted)">
            {parts?.empty ?? "Nothing here"}
          </li>
        )}
        {items.map((item, index) => {
          const up = held === item.id;
          return (
            <li
              key={item.id}
              data-sort={item.id}
              className={cn(
                "relative flex min-h-(--row) items-center gap-2.5 bg-(--btn-panel) py-1.5 ps-1.5 pe-3 transition-colors duration-150 not-first:border-t not-first:border-(--btn-line)",
                up && "z-1 bg-(--btn-soft-hover)",
              )}
            >
              <button
                type="button"
                data-grip=""
                disabled={disabled}
                aria-label={`Move ${item.label}`}
                aria-describedby={hint}
                aria-pressed={up}
                onClick={() => (up ? put(true) : pick(item.id))}
                onKeyDown={(event) => keys(event, item.id, index)}
                onPointerDown={(event) => parts?.onGrab?.(event, item.id)}
                className={cn(
                  "grid h-8 w-7 shrink-0 cursor-pointer place-items-center rounded-[min(0.375rem,var(--btn-corner))] text-(--btn-muted) transition-colors duration-150 hover:bg-(--btn-soft) hover:text-(--btn-text) disabled:cursor-not-allowed",
                  parts?.onGrab && "cursor-grab touch-none active:cursor-grabbing",
                  up && "text-(--btn-text)",
                  lineInside,
                )}
              >
                <GripIcon className="size-4" />
              </button>
              {numbered && (
                <span
                  aria-hidden
                  className="w-[2ch] shrink-0 text-end font-mono text-[0.85em] text-(--btn-muted) tabular-nums"
                >
                  {index + 1}
                </span>
              )}
              {item.icon && (
                <span aria-hidden className="flex shrink-0 text-(--btn-muted) [&>svg]:size-4">
                  {item.icon}
                </span>
              )}
              <span className="min-w-0 flex-1">
                {parts?.body?.(item, index) ?? (
                  <>
                    <span className="block truncate font-medium">{item.label}</span>
                    {item.hint && <span className="block truncate text-[0.925em] text-(--btn-muted)">{item.hint}</span>}
                  </>
                )}
              </span>
              {up && own !== null && (
                <span className="flex shrink-0 gap-0.5" onPointerDown={(event) => event.preventDefault()}>
                  <Button
                    {...looks}
                    size="small"
                    variant="quiet"
                    tabIndex={-1}
                    icon={<ArrowUpIcon />}
                    aria-label={`Move ${item.label} up`}
                    disabled={index === 0 && !parts?.onEdge}
                    onClick={() => step(item.id, index - 1)}
                  />
                  <Button
                    {...looks}
                    size="small"
                    variant="quiet"
                    tabIndex={-1}
                    icon={<ArrowDownIcon />}
                    aria-label={`Move ${item.label} down`}
                    disabled={index === items.length - 1 && !parts?.onEdge}
                    onClick={() => step(item.id, index + 1)}
                  />
                  <Button
                    {...looks}
                    size="small"
                    variant="soft"
                    tabIndex={-1}
                    icon={<CheckIcon />}
                    aria-label={`Put ${item.label} down`}
                    onClick={() => put(true)}
                  />
                </span>
              )}
              {!up && item.end && <span className="flex shrink-0 items-center gap-2">{item.end}</span>}
            </li>
          );
        })}
      </ol>
      <span id={hint} hidden>
        Press to pick it up, the arrow keys to move it, and press again to put it down. Escape puts it back.
      </span>
      <span data-kazi="" role="status" className="sr-only">
        {said}
      </span>
    </>
  );
}
