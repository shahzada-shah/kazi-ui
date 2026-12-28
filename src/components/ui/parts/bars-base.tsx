"use client";

import { onScreen } from "@/lib/on-screen";
import type { ComponentProps, ReactNode } from "react";
import { useInView } from "@/hooks/use-in-view";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { useRef } from "react";
import { fact, lineInside, useStill } from "./button-parts";
import type { ButtonSize } from "./button-props";
import { dress } from "./dress";

export type BarItem = {
  /** What you know it by. Left out, it is the label. */
  id?: string;
  label: string;
  value: number;
  icon?: ReactNode;
  /** Where it leads. */
  href?: string;
};

export const barId = ({ id, label }: BarItem) => id ?? label;

export type BarsBaseProps<Item extends BarItem = BarItem> = Omit<ComponentProps<"div">, "children" | "title"> &
  Look & {
    /** What is compared. The largest comes first. */
    items?: readonly Item[];
    /** What it shows, over the names. */
    title?: ReactNode;
    /** What the numbers are, over them. */
    unit?: ReactNode;
    /** Keeps the order you give. */
    ordered?: boolean;
    /** Only this many. */
    limit?: number;
    /** What a full bar stands for. Left out, it is the largest one. */
    max?: number;
    /** Writes a number. */
    format?: (value: number) => string;
    /** How large it is. */
    size?: ButtonSize;
    /** What it says while there is nothing. */
    empty?: ReactNode;
  };

const sizes = {
  small: "text-[0.8125rem] [--row:1.75rem]",
  medium: "text-sm [--row:2.25rem]",
  large: "text-[0.9375rem] [--row:2.75rem]",
};
const plain = (value: number) => value.toLocaleString("en-US");

export function BarsBase<Item extends BarItem>({
  items = [],
  title,
  unit,
  ordered = false,
  limit,
  max,
  format = plain,
  size = "medium",
  empty = "Nothing to compare yet",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  wrap,
  end,
  endTitle,
  under,
  ...props
}: BarsBaseProps<Item> & {
  /** Puts something around the name of a row, such as a button. */
  wrap?: (item: Item, name: ReactNode, shape: string) => ReactNode;
  /** Stands after the number. */
  end?: (item: Item) => ReactNode;
  endTitle?: ReactNode;
  under?: ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const seen = useInView(box, { once: true });
  const still = useStill(motion);
  const list = (ordered ? [...items] : [...items].sort((a, b) => b.value - a.value)).slice(0, limit);
  const full = max ?? Math.max(...list.map(({ value }) => value), 0);
  return (
    <div
      {...props}
      ref={box}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "grid w-full min-w-0 gap-2 text-start",
        sizes[size],
      )}
    >
      {(title || unit || endTitle) && (
        <div aria-hidden className="flex items-baseline gap-4 text-[0.8125rem] text-(--btn-muted)">
          <span className="min-w-0 flex-1 truncate font-medium text-(--btn-text)">{title}</span>
          <span className="shrink-0">{unit}</span>
          {endTitle && <span className="w-16 shrink-0 text-end">{endTitle}</span>}
        </div>
      )}
      {list.length === 0 ? (
        <p className="py-4 text-center text-sm text-(--btn-muted)">{empty}</p>
      ) : (
        <ol
          ref={onScreen}
          aria-label={typeof title === "string" ? title : undefined}
          className="kazi-list m-0 grid list-none gap-1 p-0"
        >
          {list.map((item, index) => {
            const share = full > 0 ? Math.max(0, Math.min(1, item.value / full)) : 0;
            const shape = cn(
              "relative flex min-h-(--row) w-full min-w-0 items-center gap-2 rounded-[inherit] px-2.5 text-start text-inherit no-underline",
              lineInside,
            );
            const name = (
              <>
                {item.icon && (
                  <span aria-hidden className="flex shrink-0 text-(--btn-muted) [&_svg]:size-4">
                    {item.icon}
                  </span>
                )}
                <span className="truncate">{item.label}</span>
              </>
            );
            return (
              <li key={barId(item)} className="flex items-center gap-4">
                <div className="group/bar relative min-w-0 flex-1 rounded-[min(0.5rem,var(--btn-corner))]">
                  <span
                    aria-hidden
                    className={cn(
                      "absolute inset-y-0 start-0 rounded-[inherit] bg-[color-mix(in_oklab,var(--btn-live)_22%,transparent)]",
                      !still && "transition-[width] duration-600 ease-[cubic-bezier(0.22,1,0.36,1)]",
                    )}
                    style={{
                      width: seen || still ? `${share * 100}%` : 0,
                      transitionDelay: still ? undefined : `${Math.min(index, 8) * 30}ms`,
                    }}
                  />
                  {wrap?.(item, name, shape) ??
                    (item.href ? (
                      <a href={item.href} className={cn(shape, "underline-offset-4 hover:underline")}>
                        {name}
                      </a>
                    ) : (
                      <span className={shape}>{name}</span>
                    ))}
                </div>
                <span className={cn("shrink-0 text-end", fact)}>{format(item.value)}</span>
                {end && <span className={cn("w-16 shrink-0 text-end", fact)}>{end(item)}</span>}
              </li>
            );
          })}
        </ol>
      )}
      {under}
    </div>
  );
}
