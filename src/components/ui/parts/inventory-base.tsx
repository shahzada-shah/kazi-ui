"use client";

import {
  useId,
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
import { pull } from "@/lib/pull";
import { rove } from "@/lib/rove";
import { hueOf, fact, lineInside, useStill } from "./button-parts";
import { dress } from "./dress";

export type InventoryItem = {
  id: string;
  name: string;
  /** The column and the row of its first cell, from 0. */
  at: readonly [number, number];
  /** How many cells it is wide and high. */
  size?: readonly [number, number];
  icon?: ReactNode;
  /** How many there are of it. */
  count?: number;
};
export type InventoryBaseProps = Omit<ComponentProps<"div">, "children" | "onChange"> &
  Look & {
    /** What is in it, when you keep it yourself. */
    items?: readonly InventoryItem[];
    /** What is in it at the start. */
    defaultItems?: readonly InventoryItem[];
    /** Runs with all of them once one was moved. */
    onItemsChange?: (items: InventoryItem[]) => void;
    /** How many cells it is wide. */
    columns?: number;
    /** How many cells it is high. */
    rows?: number;
    /** The most a cell is wide, in pixels. */
    cell?: number;
    /** What it holds. */
    label?: string;
    /** They can be seen, and not moved. */
    readOnly?: boolean;
    /** Runs with the id of the one someone pressed. */
    onItemPress?: (id: string) => void;
  };

type Spot = readonly [number, number];
type Lifted = { id: string; at: Spot; size: Spot; hand?: Spot };
const NONE: readonly InventoryItem[] = [];
export const sizeOf = ({ size = [1, 1] }: Pick<InventoryItem, "size">): Spot => size;

/** Whether something of this size fits there, beside all others. */
export function fitsAt(
  items: readonly InventoryItem[],
  id: string,
  [x, y]: Spot,
  [wide, high]: Spot,
  columns: number,
  rows: number,
) {
  if (x < 0 || y < 0 || x + wide > columns || y + high > rows) return false;
  return items.every((other) => {
    if (other.id === id) return true;
    const [w, h] = sizeOf(other);
    return x + wide <= other.at[0] || other.at[0] + w <= x || y + high <= other.at[1] || other.at[1] + h <= y;
  });
}

export function InventoryBase({
  items,
  defaultItems = NONE,
  onItemsChange,
  columns = 8,
  rows = 5,
  cell = 52,
  label = "Items",
  readOnly = false,
  onItemPress,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  reshape,
  top,
  ...props
}: InventoryBaseProps & {
  /** Another size for the one that is lifted, when this key asks for one. */
  reshape?: (key: string, size: Spot) => Spot | undefined;
  /** Over the grid. It gets all items, and puts them somewhere else. */
  top?: (items: readonly InventoryItem[], put: (items: InventoryItem[], said: string) => void) => ReactNode;
}) {
  const id = useId();
  const still = useStill(motion);
  const [kept, setKept] = useKept<readonly InventoryItem[]>(items, defaultItems, (next) => onItemsChange?.([...next]));
  const grid = useRef<HTMLUListElement>(null);
  const [lifted, setLifted] = useState<Lifted | null>(null);
  const live = useRef<Lifted | null>(null);
  const [stop, setStop] = useState<string | null>(null);
  const [said, setSaid] = useState("");
  const dragged = useRef(false);
  const lift = (next: Lifted | null) => {
    live.current = next;
    setLifted(next);
  };
  const fits = ({ id: which, at, size }: Lifted) => fitsAt(kept, which, at, size, columns, rows);
  const keep = (value: number, most: number) => Math.min(most, Math.max(0, value));
  const place = ([x, y]: Spot) => `column ${x + 1}, row ${y + 1}`;

  function put(now: Lifted, name: string) {
    lift(null);
    if (!fits(now)) return setSaid(`${name} does not fit there, and is back in its place`);
    const before = kept.find((item) => item.id === now.id);
    if (!before) return;
    setSaid(`${name} put down at ${place(now.at)}`);
    const same = before.at.join() === now.at.join() && sizeOf(before).join() === now.size.join();
    if (!same) setKept(kept.map((item) => (item.id === now.id ? { ...item, at: now.at, size: now.size } : item)));
  }
  function hold(event: PointerEvent<HTMLButtonElement>, item: InventoryItem) {
    dragged.current = false;
    if (readOnly || !grid.current || lifted) return;
    const step = grid.current.getBoundingClientRect().width / columns;
    pull(event, {
      move(x, y) {
        if (!dragged.current && Math.hypot(x, y) < 5) return;
        dragged.current = true;
        const size = live.current?.size ?? sizeOf(item);
        lift({
          id: item.id,
          size,
          hand: [x, y],
          at: [
            keep(Math.round(item.at[0] + x / step), columns - size[0]),
            keep(Math.round(item.at[1] + y / step), rows - size[1]),
          ],
        });
      },
      end(_, __, done) {
        const now = live.current;
        if (!now) return;
        if (done) put(now, item.name);
        else lift(null);
      },
    });
  }
  function keys(event: KeyboardEvent<HTMLButtonElement>, item: InventoryItem) {
    const now = lifted?.id === item.id ? lifted : null;
    if (now) {
      const other = reshape?.(event.key, now.size);
      const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
      if (!other && !way && !["Enter", " ", "Escape"].includes(event.key)) return;
      event.preventDefault();
      event.stopPropagation();
      if (event.key === "Escape") {
        lift(null);
        return setSaid(`${item.name} is back in its place`);
      }
      if (!other && !way) return put(now, item.name);
      const size = other ?? now.size;
      const at: Spot = [
        keep(now.at[0] + (way?.[0] ?? 0), columns - size[0]),
        keep(now.at[1] + (way?.[1] ?? 0), rows - size[1]),
      ];
      const next = { ...now, at, size };
      lift(next);
      return setSaid(`${place(at)}, ${fits(next) ? "fits" : "does not fit"}`);
    }
    if (!readOnly && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      onItemPress?.(item.id);
      lift({ id: item.id, at: item.at, size: sizeOf(item) });
      setSaid(`${item.name} lifted. Move it with the arrow keys, and press Enter to put it down`);
    }
  }
  const box = ([x, y]: Spot, [wide, high]: Spot): React.CSSProperties => ({
    left: `${(x / columns) * 100}%`,
    top: `${(y / rows) * 100}%`,
    width: `${(wide / columns) * 100}%`,
    height: `${(high / rows) * 100}%`,
  });
  const ordered = [...kept].sort((a, b) => a.at[1] - b.at[1] || a.at[0] - b.at[0]);
  const first = ordered.some((item) => item.id === stop) ? stop : ordered[0]?.id;
  const good = lifted && fits(lifted);
  return (
    <div
      role="group"
      aria-label={label}
      {...props}
      {...dress({ accent, theme, motion, corners, className, style }, "w-full min-w-0 text-start text-sm")}
      style={{ ...dress({ accent, theme }).style, maxWidth: columns * cell, ...style }}
    >
      {top?.(kept, (next, words) => {
        setKept(next);
        setSaid(words);
      })}
      <ul
        ref={grid}
        role="list"
        dir="ltr"
        aria-label={label}
        onKeyDown={(event) => {
          if (!lifted) rove(event);
        }}
        className="relative m-0 w-full list-none overflow-clip rounded-[min(0.625rem,var(--btn-corner))] border border-(--btn-line) bg-(--btn-well) p-0 select-none"
        style={{ aspectRatio: `${columns} / ${rows}` }}
      >
        <li role="presentation" aria-hidden className="pointer-events-none absolute inset-0">
          <svg className="size-full">
            <defs>
              <pattern id={id} width={`${100 / columns}%`} height={`${100 / rows}%`}>
                <path d="M0 0H999M0 0V999" className="stroke-(--btn-line)" strokeWidth="1" fill="none" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill={`url(#${id})`} />
          </svg>
          {lifted && (
            <span
              className={cn(
                "absolute border",
                good
                  ? "border-(--btn-live) bg-(--btn-soft-hover)"
                  : "border-dashed border-(--btn-red) bg-[color-mix(in_srgb,var(--btn-red)_12%,transparent)]",
              )}
              style={box(lifted.at, lifted.size)}
            />
          )}
        </li>
        {ordered.map((item) => {
          const up = lifted?.id === item.id ? lifted : null;
          const size = up?.size ?? sizeOf(item);
          return (
            <li
              key={item.id}
              className={cn(
                "absolute p-[3px]",
                up ? "z-10" : !still && "transition-[left,top] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
              )}
              style={{
                ...box(up && !up.hand ? up.at : item.at, size),
                transform: up?.hand ? `translate(${up.hand[0]}px, ${up.hand[1]}px)` : undefined,
              }}
            >
              <button
                type="button"
                data-item={item.id}
                tabIndex={item.id === first ? 0 : -1}
                aria-label={`${item.name}${item.count === undefined ? "" : `, ${item.count}`}, ${place(up?.at ?? item.at)}${size.join() === "1,1" ? "" : `, ${size[0]} by ${size[1]}`}`}
                aria-pressed={readOnly ? undefined : Boolean(up)}
                title={item.name}
                onFocus={() => setStop(item.id)}
                onBlur={() => up && !up.hand && lift(null)}
                onPointerDown={(event) => hold(event, item)}
                onClick={(event) => {
                  // A key says so itself, and a move is not a press.
                  if (event.detail > 0 && !dragged.current) onItemPress?.(item.id);
                }}
                onKeyDown={(event) => keys(event, item)}
                className={cn(
                  "relative grid size-full place-items-center overflow-hidden rounded-[min(0.375rem,var(--btn-corner))] border",
                  up ? "border-(--btn-live) opacity-85" : "border-(--btn-line) hover:border-(--btn-faint)",
                  readOnly ? "cursor-default" : "cursor-grab touch-none active:cursor-grabbing",
                  lineInside,
                )}
                style={{
                  background: `color-mix(in oklab, ${hueOf(item.id)} 12%, var(--btn-float))`,
                  color: `color-mix(in oklab, ${hueOf(item.id)} 80%, var(--btn-text))`,
                }}
              >
                {item.icon ? (
                  <span aria-hidden className="grid place-items-center [&_svg]:size-6">
                    {item.icon}
                  </span>
                ) : (
                  <span aria-hidden className="w-full truncate px-1 text-center text-xs">
                    {item.name}
                  </span>
                )}
                {item.count !== undefined && (
                  <span
                    aria-hidden
                    className={cn("absolute end-1 bottom-0.5 text-(--btn-muted)", fact, "text-[0.6875rem]")}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
      <span role="status" className="sr-only">
        {said}
      </span>
    </div>
  );
}
