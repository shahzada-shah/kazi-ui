"use client";

import { useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { fact, lineInside, useStill } from "./parts/button-parts";
import type { ButtonSize } from "./parts/button-props";
import { Glide } from "./parts/glide";
import { Go, type NavItem } from "./parts/nav-parts";
import { Reveal } from "./parts/reveal";
import { ChevronRightIcon } from "./parts/signs";
import { dress } from "./parts/dress";

export type SidebarItem = NavItem & {
  /** A few quiet letters at the end, such as a count. */
  detail?: ReactNode;
  /** Places under this one. It then opens and closes. */
  items?: readonly SidebarItem[];
  /** Whether it is open at the start. It is when the page people are on is in it. */
  defaultOpen?: boolean;
};

export type SidebarGroup = {
  /** What its places have in common. */
  label?: string;
  items: readonly SidebarItem[];
};

export type SidebarProps = Omit<ComponentProps<"nav">, "children"> &
  Look & {
    /** The places, in groups. */
    groups?: readonly SidebarGroup[];
    /** Stays at the top, such as a logo or who is signed in. */
    header?: ReactNode;
    /** Stays at the bottom. */
    footer?: ReactNode;
    /** What it leads through, for screen readers. */
    label?: string;
    /** How large it is. */
    size?: ButtonSize;
    /** A surface with a line around it, or nothing. */
    variant?: "plain" | "card";
  };

const sizes = {
  small: "text-[0.8125rem] [--row:1.75rem]",
  medium: "text-sm [--row:2.125rem]",
  large: "text-[0.9375rem] [--row:2.5rem]",
};
const row = cn(
  "flex min-h-(--row) w-full min-w-0 items-center gap-2.5 rounded-[min(0.5rem,var(--btn-corner))] px-2.5 text-start text-(--btn-muted) no-underline transition-colors duration-150 [&_svg]:size-4 [&_svg]:shrink-0",
  lineInside,
);
const holds = (item: SidebarItem): boolean => Boolean(item.current || item.items?.some(holds));

export function Sidebar({
  groups = [],
  header,
  footer,
  label = "Main",
  size = "medium",
  variant = "plain",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: SidebarProps) {
  const id = useId();
  const still = useStill(motion);
  const list = useRef<HTMLDivElement>(null);
  return (
    <nav
      aria-label={label}
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "flex w-60 max-w-full min-w-0 flex-col gap-3 text-start",
        sizes[size],
        variant === "card" && "rounded-[min(1rem,var(--btn-corner))] border border-(--btn-line) bg-(--btn-panel) p-2",
      )}
    >
      {header && <div className="shrink-0">{header}</div>}
      <div
        ref={list}
        className="relative isolate grid min-h-0 flex-1 content-start gap-5 overflow-y-auto [scrollbar-width:thin]"
      >
        {groups.map((group, index) => (
          <div
            key={index}
            role={group.label ? "group" : undefined}
            aria-labelledby={group.label ? `${id}-${index}` : undefined}
          >
            {group.label && (
              <p id={`${id}-${index}`} className="mb-1 px-2.5 text-[0.75rem] font-medium text-(--btn-muted)">
                {group.label}
              </p>
            )}
            <Places items={group.items} still={still} />
          </div>
        ))}
        <Glide box={list} still={still} className="-z-1" />
      </div>
      {footer && <div className="shrink-0">{footer}</div>}
    </nav>
  );
}

const Places = ({ items, still }: { items: readonly SidebarItem[]; still: boolean }) => (
  <ul role="list" className="grid list-none gap-0.5">
    {items.map((item, index) => (
      <li key={index}>{item.items ? <Nested item={item} still={still} /> : <Place item={item} />}</li>
    ))}
  </ul>
);

const Place = ({ item }: { item: SidebarItem }) => (
  <Go
    item={item}
    data-glide={item.href ? "" : undefined}
    className={cn(
      row,
      item.href && "hover:text-(--btn-tone)",
      item.current && "bg-(--btn-soft) font-medium text-(--btn-tone)",
    )}
  >
    {item.icon}
    <span className="min-w-0 flex-1 truncate">{item.label}</span>
    {item.detail !== undefined && <span className={cn("shrink-0 text-(--btn-muted)", fact)}>{item.detail}</span>}
  </Go>
);

function Nested({ item, still }: { item: SidebarItem; still: boolean }) {
  const id = useId();
  const [open, setOpen] = useState(item.defaultOpen ?? holds(item));
  return (
    <>
      <button
        type="button"
        data-glide=""
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        className={cn(
          row,
          "cursor-pointer hover:text-(--btn-tone)",
          !open && holds(item) && "font-medium text-(--btn-tone)",
        )}
      >
        {item.icon}
        <span className="min-w-0 flex-1 truncate">{item.label}</span>
        <ChevronRightIcon
          className={cn(
            "size-3.5! rtl:-scale-x-100",
            !still && "transition-[rotate] duration-200",
            open && "rotate-90",
          )}
        />
      </button>
      <Reveal id={id} open={open} still={still}>
        <div className={cn("pt-0.5", item.icon ? "ms-[1.1875rem] border-s border-(--btn-line) ps-2" : "ps-3")}>
          <Places items={item.items!} still={still} />
        </div>
      </Reveal>
    </>
  );
}
