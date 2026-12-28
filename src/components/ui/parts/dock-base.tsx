"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { rove } from "@/lib/rove";
import { Badge } from "../badge";
import { Tooltip } from "../tooltip";
import { line } from "./button-parts";
import type { ButtonSize } from "./button-props";
import { dress, panel } from "./dress";

export type DockItem = {
  /** What it is called. It shows in a small note beside the icon. */
  label: string;
  icon?: ReactNode;
  /** Makes it a link. */
  href?: string;
  /** The one people are at. */
  current?: boolean;
  /** How many things wait there. */
  count?: number;
  disabled?: boolean;
  onPress?: () => void;
};

export type DockBaseProps = Omit<ComponentProps<"nav">, "children"> &
  Look & {
    /** The tools, each with an icon and a name. */
    items?: readonly DockItem[];
    /** Beside each other, or on top of each other. */
    direction?: "row" | "column";
    /** How large it is. */
    size?: ButtonSize;
    /** What it is, for screen readers. */
    label?: string;
  };

const sizes = {
  small: "text-[0.8125rem] [--spot:2rem] [--sign:1rem]",
  medium: "text-sm [--spot:2.5rem] [--sign:1.125rem]",
  large: "text-base [--spot:3rem] [--sign:1.375rem]",
};

export function DockBase({
  items = [],
  direction = "row",
  size = "medium",
  label = "Dock",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  onKeyDown,
  breaks,
  end,
  ...props
}: DockBaseProps & {
  /** A thin line goes before these. */
  breaks?: readonly number[];
  /** Shown after the last one. */
  end?: ReactNode;
}) {
  const looks = { accent, theme, motion, corners };
  const column = direction === "column";
  return (
    <nav
      aria-label={label}
      {...props}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (!event.defaultPrevented) rove(event);
      }}
      {...dress(
        { ...looks, className, style },
        panel,
        "inline-flex w-fit max-w-full items-center gap-1 p-1.5",
        sizes[size],
        column && "flex-col",
      )}
    >
      {items.map(({ label, icon, href, current, count, disabled, onPress }, index) => {
        const shared = {
          "data-item": index,
          "aria-label": count ? `${label}, ${count}` : label,
          "aria-current": current ? (href ? ("page" as const) : ("true" as const)) : undefined,
          onClick: onPress,
          className: cn(
            "relative grid size-(--spot) shrink-0 cursor-pointer place-items-center rounded-[min(0.625rem,var(--btn-corner))] text-(--btn-muted) transition-colors duration-150 hover:bg-(--btn-soft) hover:text-(--btn-text) disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-(--sign)",
            line,
            current && "bg-(--btn-soft) text-(--btn-text)",
          ),
        };
        const inside = (
          <>
            <span aria-hidden className="grid place-items-center">
              {icon ?? label.slice(0, 1)}
            </span>
            {Boolean(count) && (
              <span aria-hidden className="absolute -end-0.5 -top-0.5">
                <Badge size="small" variant="solid" count={count} />
              </span>
            )}
            {current && (
              <span
                aria-hidden
                className={cn(
                  "absolute rounded-full bg-(--btn-live)",
                  column ? "inset-y-0 start-0.5 my-auto h-1 w-1" : "inset-x-0 bottom-0.5 mx-auto h-1 w-1",
                )}
              />
            )}
          </>
        );
        return (
          <div key={index} className={cn("flex items-center gap-1", column && "flex-col")}>
            {breaks?.includes(index) && (
              <span
                aria-hidden
                className={cn("shrink-0 bg-(--btn-line)", column ? "my-0.5 h-px w-6" : "mx-0.5 h-6 w-px")}
              />
            )}
            <Tooltip {...looks} text={label} side={column ? "end" : "top"}>
              {href && !disabled ? (
                <a {...shared} href={href}>
                  {inside}
                </a>
              ) : (
                <button {...shared} type="button" disabled={disabled}>
                  {inside}
                </button>
              )}
            </Tooltip>
          </div>
        );
      })}
      {end}
    </nav>
  );
}
