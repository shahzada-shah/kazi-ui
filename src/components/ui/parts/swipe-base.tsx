"use client";

import { useRef, useState, type ComponentProps, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { pull } from "@/lib/pull";
import { Button } from "../button";
import { lineInside, useStill } from "./button-parts";
import { CloseIcon, MoreIcon } from "./signs";
import { dress, panel } from "./dress";

export type SwipeAction = {
  label: string;
  icon?: ReactNode;
  onPress?: () => void;
  /** It takes something away. */
  danger?: boolean;
  disabled?: boolean;
};

export type SwipeRowBaseProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** The row itself. */
    children?: ReactNode;
    /** What can be done with it. They show once it is swiped, or with its button. */
    actions?: readonly SwipeAction[];
    /** What the row is, for screen readers. */
    label?: string;
    /** A card, or a row in something of your own. */
    variant?: "card" | "plain";
    /** Runs when the actions show or go away. */
    onOpenChange?: (open: boolean) => void;
  };

const NONE: readonly SwipeAction[] = [];
type Side = "start" | "end" | null;

export function SwipeRowBase({
  children,
  actions = NONE,
  label = "row",
  variant = "card",
  onOpenChange,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  before = NONE,
  ...props
}: SwipeRowBaseProps & {
  /** Actions on the other side. */
  before?: readonly SwipeAction[];
}) {
  const box = useRef<HTMLDivElement>(null);
  const more = useRef<HTMLSpanElement>(null);
  const still = useStill(motion);
  const [open, setOpen] = useState<Side>(null);
  const [by, setBy] = useState<number | null>(null);
  const moved = useRef(false);
  const sets = { start: before, end: actions };
  // Each one is as wide as the next, so it is known how far the row goes.
  const wide = (side: Side) => (side ? sets[side].length * 76 : 0);
  const at = open === "end" ? -wide("end") : wide(open);
  const show = (side: Side) => {
    if (side === open) return;
    setOpen(side);
    onOpenChange?.(side !== null);
  };
  const back = () => {
    show(null);
    more.current?.querySelector("button")?.focus();
  };
  function swipe(event: PointerEvent<HTMLElement>) {
    moved.current = false;
    if (event.pointerType === "mouse" && (event.target as HTMLElement).closest("a, button, input, textarea, select"))
      return;
    const way = getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1;
    pull(event, {
      move(x, y) {
        if (!moved.current && (Math.abs(x) < 6 || Math.abs(x) < Math.abs(y))) return;
        moved.current = true;
        const to = at + x * way;
        const [low, high] = [-wide("end"), wide("start")];
        // Past the last action it gives way less and less.
        setBy(to < low ? low + (to - low) / 5 : to > high ? high + (to - high) / 5 : to);
      },
      end(x, _y, done) {
        setBy(null);
        if (!done || !moved.current) return;
        const to = at + x * way;
        show(
          to < -wide("end") / 2 && actions.length ? "end" : to > wide("start") / 2 && before.length ? "start" : null,
        );
      },
    });
  }
  const now = by ?? at;
  // The button goes from one side to the other, and then closes.
  const stops = (["end", "start"] as const).filter((side) => sets[side].length > 0);
  const list = (side: "start" | "end") =>
    sets[side].length > 0 && (
      <div
        role="group"
        aria-label={`Actions for ${label}`}
        inert={open !== side}
        className={cn("absolute inset-y-0 flex", side === "start" ? "start-0" : "end-0")}
        style={{ width: wide(side) }}
      >
        {sets[side].map(({ label: name, icon, onPress, danger, disabled }, index) => (
          <button
            key={index}
            type="button"
            disabled={disabled}
            onClick={() => {
              onPress?.();
              back();
            }}
            className={cn(
              "grid min-w-0 flex-1 cursor-pointer content-center justify-items-center gap-1 px-1 text-[0.75rem] font-medium transition-colors duration-150 not-first:border-s not-first:border-(--btn-line) disabled:cursor-not-allowed disabled:opacity-45 [&_svg]:size-4",
              danger
                ? "text-(--btn-red) hover:bg-[color-mix(in_srgb,var(--btn-red)_10%,transparent)]"
                : "hover:bg-(--btn-soft-hover)",
              lineInside,
            )}
          >
            {icon}
            <span className="max-w-full truncate">{name}</span>
          </button>
        ))}
      </div>
    );
  return (
    <div
      {...props}
      ref={box}
      onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
        props.onKeyDown?.(event);
        if (event.key !== "Escape" || !open) return;
        event.stopPropagation();
        back();
      }}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "relative isolate w-full min-w-0 overflow-clip text-start text-sm",
        variant === "card" ? cn(panel, "[--fill:var(--btn-well)]") : "bg-(--btn-well)",
      )}
    >
      {list("start")}
      {list("end")}
      <div
        onPointerDown={swipe}
        onClickCapture={(event) => {
          if (!moved.current) return;
          moved.current = false;
          event.preventDefault();
          event.stopPropagation();
        }}
        className={cn(
          "relative z-1 flex min-h-12 touch-pan-y items-center gap-2 bg-(--btn-panel) ps-4 pe-2 rtl:[--way:-1]",
          now !== 0 && "outline-1 outline-(--btn-line) outline-solid",
          by !== null && "select-none",
        )}
        style={{
          translate: `calc(${now}px * var(--way, 1)) 0`,
          transition: still || by !== null ? "none" : "translate 300ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        <div className="min-w-0 flex-1 py-3">{children}</div>
        {(actions.length > 0 || before.length > 0) && (
          <span ref={more} className="shrink-0">
            <Button
              {...{ accent, theme, motion, corners }}
              size="small"
              variant="quiet"
              icon={open && open === stops.at(-1) ? <CloseIcon /> : <MoreIcon />}
              aria-label={
                !open
                  ? `Show actions for ${label}`
                  : open === stops.at(-1)
                    ? `Hide actions for ${label}`
                    : `Show more actions for ${label}`
              }
              aria-expanded={open !== null}
              onClick={() => show(stops[open ? stops.indexOf(open) + 1 : 0] ?? null)}
            />
          </span>
        )}
      </div>
    </div>
  );
}
