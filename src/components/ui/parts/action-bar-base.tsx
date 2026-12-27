"use client";

import { useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode, type RefObject } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { rove } from "@/lib/rove";
import { lineInside, useStill } from "./button-parts";
import type { ButtonSize } from "./button-props";
import { dress, panel } from "./dress";

export type ActionBarItem = {
  /** What it does. It shows once someone is at it. */
  label: string;
  icon?: ReactNode;
  /** Makes it a link. */
  href?: string;
  /** For something that removes. */
  danger?: boolean;
  disabled?: boolean;
  onPress?: () => void;
};
export type ActionBarBaseProps<Item extends ActionBarItem = ActionBarItem> = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** What can be done, each with an icon and a word or two. */
    items?: readonly Item[];
    /** The one that shows its words while nobody is there. Left out, it is the first. */
    rest?: number;
    /** How large it is. */
    size?: ButtonSize;
    /** What the actions are about, for screen readers. */
    label?: string;
  };

const sizes = {
  small: "text-[0.8125rem] [--spot:2rem] [--sign:1rem]",
  medium: "text-sm [--spot:2.5rem] [--sign:1.125rem]",
  large: "text-base [--spot:3rem] [--sign:1.375rem]",
};

/** One of them always shows its words, and all words get the same room. So the bar never changes its width, and nothing slips away from under the pointer. */
export function ActionBarBase<Item extends ActionBarItem>({
  items = [],
  rest = 0,
  size = "medium",
  label = "Actions",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  onKeyDown,
  after,
  end,
  bar,
  ...props
}: ActionBarBaseProps<Item> & {
  /** Shown after the words of one. */
  after?: (item: Item) => ReactNode;
  /** Stands at the end of the row. */
  end?: ReactNode;
  /** Gets the row. */
  bar?: RefObject<HTMLDivElement | null>;
}) {
  const own = useRef<HTMLDivElement>(null);
  const row = bar ?? own;
  const words = useRef<HTMLSpanElement>(null);
  const [wide, setWide] = useState<number | null>(null);
  const [at, setAt] = useState<number | null>(null);
  const [stop, setStop] = useState(0);
  const still = useStill(motion);
  const open = at !== null && at < items.length ? at : Math.min(rest, items.length - 1);
  useLayoutEffect(() => {
    const element = words.current;
    if (!element) return;
    const measure = () => setWide(element.offsetWidth || null);
    measure();
    const watch = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    watch?.observe(element);
    return () => watch?.disconnect();
  }, []);
  const said = (item: Item) => (
    <span className="inline-flex items-center gap-2 ps-0.5 pe-3.5 whitespace-nowrap">
      {item.label}
      {after?.(item)}
    </span>
  );
  return (
    <div
      role="toolbar"
      aria-label={label}
      {...props}
      ref={row}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (!event.defaultPrevented) rove(event);
      }}
      onPointerLeave={() => setAt(null)}
      onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && setAt(null)}
      {...dress(
        { accent, theme, motion, corners, className, style },
        panel,
        "relative inline-flex w-fit max-w-full items-center gap-1 p-1 font-medium",
        sizes[size],
      )}
    >
      <span
        ref={words}
        aria-hidden
        className="pointer-events-none invisible absolute start-0 top-0 grid *:col-start-1 *:row-start-1"
      >
        {items.map((item, index) => (
          <span key={index}>{said(item)}</span>
        ))}
      </span>
      {items.map((item, index) => {
        const { label: name, icon, href, danger, disabled, onPress } = item;
        const on = index === open;
        const shared = {
          "data-item": index,
          "aria-label": name,
          tabIndex: index === Math.min(stop, items.length - 1) ? 0 : -1,
          onPointerEnter: () => setAt(index),
          onFocus: () => {
            setAt(index);
            setStop(index);
          },
          onClick: onPress,
          className: cn(
            "relative flex h-(--spot) shrink-0 cursor-pointer items-center overflow-hidden rounded-[min(0.625rem,var(--btn-corner))] no-underline transition-colors duration-150 select-none disabled:cursor-default disabled:opacity-40 [&_svg]:size-(--sign)",
            lineInside,
            danger ? "text-(--btn-red)" : on ? "text-(--btn-text)" : "text-(--btn-muted)",
            on && (danger ? "bg-[color-mix(in_srgb,var(--btn-red)_10%,transparent)]" : "bg-(--btn-soft)"),
          ),
        };
        const inside = (
          <>
            <span aria-hidden className="grid size-(--spot) shrink-0 place-items-center">
              {icon ?? name.slice(0, 1)}
            </span>
            <span
              aria-hidden
              className={cn(
                "flex overflow-hidden",
                !still && "transition-[width,opacity] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]",
                !on && "opacity-0",
              )}
              style={{ width: on ? (wide ?? "auto") : 0 }}
            >
              {said(item)}
            </span>
          </>
        );
        return href && !disabled ? (
          <a key={index} {...shared} href={href}>
            {inside}
          </a>
        ) : (
          <button key={index} {...shared} type="button" disabled={disabled}>
            {inside}
          </button>
        );
      })}
      {end}
    </div>
  );
}
