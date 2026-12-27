"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { rove } from "@/lib/rove";
import { Button } from "../button";
import { useStill } from "./button-parts";
import type { ButtonSize, ButtonVariant } from "./button-props";
import { Go, type NavItem } from "./nav-parts";
import { popupRow, popupShape, usePopup } from "./popup";
import { ChevronDownIcon } from "./signs";
import { dress } from "./dress";

export type MegaMenuItem = NavItem & {
  /** A quieter line under it. */
  hint?: string;
};
export type MegaMenuGroup = { label?: string; items: readonly MegaMenuItem[] };

export type MegaMenuBaseProps = Look & {
  /** What the button says. */
  label?: string;
  /** The links, each group in a column of its own. */
  groups?: readonly MegaMenuGroup[];
  /** Under the links, across the whole panel. */
  footer?: ReactNode;
  /** How much the button stands out. */
  variant?: ButtonVariant;
  /** How large it is. */
  size?: ButtonSize;
  /** The edge the panel lines up with. */
  align?: "start" | "center" | "end";
  /** Whether it is open, when you keep that yourself. */
  open?: boolean;
  /** Runs when it opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Your own classes for the panel. */
  className?: string;
  /** Styles of your own, on the outer element. */
  style?: React.CSSProperties;
};

export function MegaMenuBase({
  label = "Menu",
  groups = [],
  footer,
  aside,
  variant = "quiet",
  size = "small",
  align = "start",
  open: given,
  onOpenChange,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
}: MegaMenuBaseProps & { /** A column of its own after the links. */ aside?: ReactNode }) {
  const id = useId();
  const button = useRef<HTMLSpanElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [kept, setKept] = useState(false);
  const open = given ?? kept;
  const still = useStill(motion);
  const set = (next: boolean) => {
    setKept(next);
    onOpenChange?.(next);
  };
  usePopup(button, panel, { open, onClose: () => set(false), align, gap: 8 });
  return (
    <>
      <span
        data-kazi=""
        ref={button}
        className="inline-flex"
        onKeyDown={(event) => {
          if (event.key !== "ArrowDown") return;
          event.preventDefault();
          if (!open) set(true);
          requestAnimationFrame(() => panel.current?.querySelector<HTMLElement>("[data-item]")?.focus());
        }}
      >
        <Button
          {...{ accent, theme, motion, corners, variant, size }}
          iconEnd={
            <ChevronDownIcon
              className={cn("size-3.5!", !still && "transition-[rotate] duration-200", open && "rotate-180")}
            />
          }
          aria-expanded={open}
          aria-controls={id}
          onClick={() => set(!open)}
        >
          {label}
        </Button>
      </span>
      <div
        ref={panel}
        id={id}
        popover="manual"
        role="group"
        aria-label={label}
        onKeyDown={rove}
        onClick={(event) => (event.target as Element).closest("a") && set(false)}
        {...dress(
          { accent, theme, motion, corners, className, style },
          popupShape(still),
          "w-max max-w-[calc(100vw-1rem)] p-1",
        )}
      >
        <MegaColumns {...{ id, groups, footer, aside }} />
      </div>
    </>
  );
}

/** What is in the panel: the links in their columns, and the line under them. */
export function MegaColumns({
  id,
  groups = [],
  footer,
  aside,
}: Pick<MegaMenuBaseProps, "groups" | "footer"> & { id: string; aside?: ReactNode }) {
  const starts = groups.map((_, index) => groups.slice(0, index).reduce((sum, { items }) => sum + items.length, 0));
  return (
    <>
      <div className="grid gap-x-1 gap-y-3 p-1 sm:grid-flow-col sm:auto-cols-[minmax(12rem,16rem)]">
        {groups.map((group, index) => (
          <div key={index} className="min-w-0">
            {group.label && (
              <p id={`${id}-${index}`} className="px-2.5 pt-1.5 pb-1 text-[0.75rem] font-medium text-(--btn-muted)">
                {group.label}
              </p>
            )}
            <ul
              role="list"
              aria-labelledby={group.label ? `${id}-${index}` : undefined}
              className="grid list-none gap-0.5"
            >
              {group.items.map((item, at) => (
                <li key={at}>
                  <Go
                    item={item}
                    data-item={starts[index] + at}
                    className={cn(popupRow, item.hint && "items-start py-2", item.current && "bg-(--btn-soft)")}
                  >
                    {item.icon && <span className="flex h-5 items-center text-(--btn-muted)">{item.icon}</span>}
                    <span className="min-w-0">
                      <span className="block leading-5 font-medium">{item.label}</span>
                      {item.hint && (
                        <span className="block text-[0.8125rem] leading-snug text-pretty text-(--btn-muted)">
                          {item.hint}
                        </span>
                      )}
                    </span>
                  </Go>
                </li>
              ))}
            </ul>
          </div>
        ))}
        {aside}
      </div>
      {footer && (
        <div className="mt-1 flex items-center gap-3 border-t border-(--btn-line) px-3.5 py-2.5 text-(--btn-muted)">
          {footer}
        </div>
      )}
    </>
  );
}
