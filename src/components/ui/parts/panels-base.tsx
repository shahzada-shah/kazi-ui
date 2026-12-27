"use client";

import {
  Fragment,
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
import { useStill } from "./button-parts";
import { dress } from "./dress";

export type Panel = {
  id: string;
  /** What is in it, for screen readers. */
  label?: string;
  content?: ReactNode;
  /** How much of the room it has at the start, in percent. */
  size?: number;
  /** The least and the most it can have, in percent. */
  min?: number;
  max?: number;
};

export type PanelsBaseProps<Each extends Panel = Panel> = Omit<ComponentProps<"div">, "children" | "onResize"> &
  Look & {
    /** The panels, two or more. */
    panels?: readonly Each[];
    /** Puts them under each other. */
    vertical?: boolean;
    /** How much each has, in percent, when you keep it yourself. */
    sizes?: readonly number[];
    /** Runs with the sizes while they change. */
    onSizesChange?: (sizes: readonly number[]) => void;
    /** A card around them, or only the lines between them. */
    variant?: "card" | "plain";
  };

/** The sizes at the start. What has none shares what is left. */
export function firstSizes(panels: readonly Panel[]) {
  const left = Math.max(0, 100 - panels.reduce((sum, { size = 0 }) => sum + size, 0));
  const open = panels.filter(({ size }) => size === undefined).length;
  const sizes = panels.map(({ size }) => size ?? left / open);
  const sum = sizes.reduce((all, size) => all + size, 0) || 1;
  return sizes.map((size) => (size / sum) * 100);
}

const NONE: readonly never[] = [];
export type PanelsParts<Each> = {
  /** Draws what is in a panel. */
  content?: (panel: Each, index: number) => ReactNode;
  /** Shown on the line after a panel. */
  onLine?: (index: number) => ReactNode;
  /** Panels that take no room. */
  folded?: readonly string[];
  onLineKey?: (event: KeyboardEvent<HTMLElement>, index: number) => void;
  onLinePress?: (index: number) => void;
};

export function PanelsBase<Each extends Panel>({
  panels = NONE,
  vertical = false,
  sizes,
  onSizesChange,
  variant = "card",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  parts,
  ...props
}: PanelsBaseProps<Each> & { parts?: PanelsParts<Each> }) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const [kept, setKept] = useKept<readonly number[]>(sizes, firstSizes(panels), onSizesChange);
  const [held, setHeld] = useState<number | null>(null);
  const still = useStill(motion);
  const now = kept.length === panels.length ? kept : firstSizes(panels);
  const folded = panels.map((panel) => Boolean(parts?.folded?.includes(panel.id)));

  /** How far the line after a panel can go, as the size of that panel. */
  const reach = (index: number) => {
    const [a, b, both] = [panels[index], panels[index + 1], now[index] + now[index + 1]];
    return [Math.max(a.min ?? 10, both - (b.max ?? 100)), Math.min(a.max ?? 100, both - (b.min ?? 10))];
  };
  const set = (index: number, size: number, from = now) => {
    const [low, high] = reach(index);
    const next = [...from];
    next[index] = Math.min(Math.max(size, low), Math.max(low, high));
    next[index + 1] = from[index] + from[index + 1] - next[index];
    if (Math.abs(next[index] - now[index]) > 0.01) setKept(next);
  };
  const rtl = () => !vertical && box.current !== null && getComputedStyle(box.current).direction === "rtl";
  function keys(event: KeyboardEvent<HTMLElement>, index: number) {
    parts?.onLineKey?.(event, index);
    if (event.defaultPrevented) return;
    const [less, more] = vertical
      ? ["ArrowUp", "ArrowDown"]
      : rtl()
        ? ["ArrowRight", "ArrowLeft"]
        : ["ArrowLeft", "ArrowRight"];
    const [low, high] = reach(index);
    const step = event.shiftKey ? 10 : 2;
    const to = { [less]: now[index] - step, [more]: now[index] + step, Home: low, End: high }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    set(index, to);
  }
  function drag(event: PointerEvent<HTMLElement>, index: number) {
    const room = box.current!.getBoundingClientRect();
    const all = (vertical ? room.height : room.width) || 1;
    const [start, side] = [now, rtl() ? -1 : 1];
    setHeld(index);
    pull(event, {
      move: (x, y) => set(index, start[index] + ((vertical ? y : x * side) / all) * 100, start),
      end: () => setHeld(null),
    });
  }
  return (
    <div
      {...props}
      ref={box}
      data-held={held === null ? undefined : ""}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "flex size-full min-h-0 min-w-0 text-start text-sm",
        vertical && "flex-col",
        variant === "card" &&
          "overflow-clip rounded-[min(1rem,var(--btn-corner))] border border-(--btn-line) bg-(--btn-panel)",
        held !== null && "select-none",
      )}
    >
      {panels.map((panel, index) => {
        const last = index === panels.length - 1;
        const off = folded[index];
        const [low, high] = last ? [0, 0] : reach(index);
        return (
          <Fragment key={panel.id}>
            <section
              id={`${id}-${panel.id}`}
              aria-label={panel.label}
              inert={off || undefined}
              className={cn(
                "min-h-0 min-w-0 overflow-hidden",
                held === null && !still && parts?.folded && "transition-[flex-grow] duration-300 ease-out",
              )}
              style={{ flex: `${off ? 0 : now[index]} 1 0` }}
            >
              {parts?.content?.(panel, index) ?? panel.content}
            </section>
            {!last && (
              <div className={cn("group/side relative z-1 shrink-0", vertical ? "h-px" : "w-px")}>
                <div
                  role="separator"
                  aria-orientation={vertical ? "horizontal" : "vertical"}
                  aria-label={panel.label ? `Size of ${panel.label}` : "Size"}
                  aria-controls={`${id}-${panel.id}`}
                  aria-valuemin={Math.round(low)}
                  aria-valuemax={Math.round(high)}
                  aria-valuenow={Math.round(off ? 0 : now[index])}
                  aria-valuetext={`${Math.round(off ? 0 : now[index])}%`}
                  tabIndex={0}
                  onKeyDown={(event) => keys(event, index)}
                  onPointerDown={(event) => drag(event, index)}
                  onDoubleClick={() => parts?.onLinePress?.(index)}
                  className={cn(
                    "group/line relative size-full touch-none bg-(--btn-line) outline-none before:absolute",
                    vertical
                      ? "cursor-row-resize before:inset-x-0 before:-inset-y-2"
                      : "cursor-col-resize before:-inset-x-2 before:inset-y-0",
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      "pointer-events-none absolute top-1/2 left-1/2 -translate-1/2 rounded-full border border-(--btn-line) bg-(--btn-panel) transition-colors duration-150 group-hover/line:bg-(--btn-solid) group-focus-visible/line:outline-1 group-focus-visible/line:outline-offset-2 group-focus-visible/line:outline-(--btn-muted) group-focus-visible/line:outline-solid",
                      vertical ? "h-1.5 w-8" : "h-8 w-1.5",
                      held === index && "bg-(--btn-solid)",
                    )}
                  />
                </div>
                {parts?.onLine?.(index)}
              </div>
            )}
          </Fragment>
        );
      })}
    </div>
  );
}
