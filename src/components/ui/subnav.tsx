"use client";

import { useLayoutEffect, useRef, type ComponentProps, type ReactNode } from "react";
import { useIndicator } from "@/hooks/use-indicator";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { scaleOf } from "@/lib/scale";
import { fact, lineInside, useStill } from "./parts/button-parts";
import type { ButtonSize } from "./parts/button-props";
import { dress } from "./parts/dress";
import { Glide } from "./parts/glide";
import { Go, type NavItem } from "./parts/nav-parts";
import { ScrollShadow } from "./scroll-shadow";

export type SubnavItem = NavItem & {
  /** A few quiet letters after the words, such as a count. */
  detail?: ReactNode;
};
export type SubnavProps = Omit<ComponentProps<"nav">, "children"> &
  Look & {
    /** The pages of this part, one of them marked as `current`. */
    items?: readonly SubnavItem[];
    /** What they lead through, for screen readers. */
    label?: string;
    /** Something at the end that does not scroll, such as a Button. */
    end?: ReactNode;
    /** Stays at the top while the page scrolls. A number leaves room for what is over it, in pixels. */
    sticky?: boolean | number;
    /** How large it is. */
    size?: ButtonSize;
  };

const NONE: readonly SubnavItem[] = [];
const rows = {
  small: "text-[0.8125rem] [--row:2.5rem]",
  medium: "text-sm [--row:3rem]",
  large: "text-[0.9375rem] [--row:3.5rem]",
};

export function Subnav({
  items = NONE,
  label = "In this part",
  end,
  sticky = false,
  size = "medium",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: SubnavProps) {
  const list = useRef<HTMLUListElement>(null);
  const still = useStill(motion);
  const at = items.findIndex((item) => item.current);
  const mark = useIndicator(list, String(at));
  // The page people are on is never out of sight.
  useLayoutEffect(() => {
    const item = list.current?.querySelector<HTMLElement>("[aria-current]");
    const box = list.current?.closest<HTMLElement>("[data-scroll]");
    if (!item || !box || box.scrollWidth <= box.clientWidth) return;
    const left = (item.getBoundingClientRect().left - box.getBoundingClientRect().left) / scaleOf(box);
    if (left < 0 || left + item.offsetWidth > box.clientWidth)
      box.scrollLeft += left - (box.clientWidth - item.offsetWidth) / 2;
  }, [at]);
  return (
    <nav
      aria-label={label}
      {...props}
      {...dress(
        {
          accent,
          theme,
          motion,
          corners,
          className,
          style: { ...(sticky !== false && { top: typeof sticky === "number" ? sticky : 0 }), ...style },
        },
        "flex w-full min-w-0 items-center gap-2 border-b border-(--btn-line) text-start",
        rows[size],
        sticky !== false && "sticky z-10 bg-(--background,var(--btn-panel))",
      )}
    >
      <ScrollShadow
        data-scroll=""
        direction="sideways"
        size={24}
        hideBar
        role="presentation"
        label={undefined}
        aria-label={undefined}
        tabIndex={-1}
        className="flex-1"
      >
        <ul ref={list} role="list" className="relative flex h-(--row) w-max list-none items-center gap-0.5">
          <Glide box={list} still={still} />
          {items.map((item, index) => (
            <li key={index} data-item={index} className="flex h-full items-center">
              <Go
                item={item}
                data-glide=""
                className={cn(
                  "relative inline-flex h-[calc(var(--row)-1rem)] items-center gap-2 rounded-[min(0.5rem,var(--btn-corner))] px-2.5 whitespace-nowrap text-(--btn-muted) no-underline transition-colors duration-150 [&_svg]:size-4",
                  item.href && "hover:text-(--btn-tone)",
                  item.current && "font-medium text-(--btn-tone)",
                  lineInside,
                )}
              >
                {item.icon && (
                  <span aria-hidden className="relative flex">
                    {item.icon}
                  </span>
                )}
                <span className="relative">{item.label}</span>
                {item.detail !== undefined && " "}
                {item.detail !== undefined && (
                  <span className={cn("relative text-(--btn-muted)", fact)}>{item.detail}</span>
                )}
              </Go>
            </li>
          ))}
          {mark && at >= 0 && (
            <span
              aria-hidden
              className={cn(
                "absolute bottom-0 left-0 h-0.5 rounded-full bg-(--btn-live)",
                !still && "transition-[translate,width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
              )}
              style={{ width: mark.width - 20, translate: `${mark.left + 10}px 0` }}
            />
          )}
        </ul>
      </ScrollShadow>
      {end && <div className="flex shrink-0 items-center gap-1.5">{end}</div>}
    </nav>
  );
}
