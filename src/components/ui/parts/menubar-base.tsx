"use client";

import {
  useId,
  useRef,
  useState,
  type ComponentProps,
  type ComponentType,
  type ReactNode,
  type RefObject,
} from "react";
import { useFadeAway } from "@/hooks/use-fade-away";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { lineInside, useStill } from "./button-parts";
import type { ButtonSize } from "./button-props";
import { MenuRow, useMenuKeys, type MenuItem } from "./menu-parts";
import { popupShape, usePopup } from "./popup";
import { dress, panel } from "./dress";

/** A line between two groups of a menu is written as `"line"`. */
export type Menu<Item extends MenuItem = MenuItem> = { label: string; items: readonly (Item | "line")[] };

export type MenubarBaseProps<Item extends MenuItem = MenuItem> = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** The menus, from the first to the last. */
    menus?: readonly Menu<Item>[];
    /** What it belongs to, for screen readers. */
    label?: string;
    /** On a surface of its own, or on the page. */
    variant?: "card" | "plain";
    /** How large it is. */
    size?: ButtonSize;
  };

export type MenubarRowProps<Item> = { item: Item; index: number; close: () => void; looks: Look };
const PlainRow = ({ item, index, close }: MenubarRowProps<MenuItem>) => (
  <MenuRow
    item={item}
    index={index}
    onPress={() => {
      close();
      item.onSelect?.();
    }}
  />
);

const sizes = {
  small: "text-[0.8125rem] [--tall:1.75rem]",
  medium: "text-sm [--tall:2rem]",
  large: "text-base [--tall:2.375rem]",
};

export function MenubarBase<Item extends MenuItem>({
  menus = [],
  label = "Menu",
  variant = "card",
  size = "medium",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  row: Row = PlainRow,
  ...props
}: MenubarBaseProps<Item> & { /** Draws a row in its own way. */ row?: ComponentType<MenubarRowProps<Item>> }) {
  const id = useId();
  const bar = useRef<HTMLDivElement>(null);
  const panelOf = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  const [stop, setStop] = useState(0);
  const still = useStill(motion);
  const anchor = useRef<HTMLElement>(null);

  const buttons = () => [...(bar.current?.querySelectorAll<HTMLElement>("[data-menu]") ?? [])];
  const show = (index: number, enter?: "first" | "last") => {
    const to = (index + menus.length) % menus.length;
    anchor.current = buttons()[to];
    setStop(to);
    setOpen(to);
    if (enter)
      requestAnimationFrame(() =>
        [...(panelOf.current?.querySelectorAll<HTMLElement>("[data-item]") ?? [])]
          .at(enter === "first" ? 0 : -1)
          ?.focus(),
      );
    else anchor.current?.focus();
  };
  const walk = (way: number, inside: boolean) => {
    const to = (stop + way + menus.length) % menus.length;
    if (open !== null) return show(to, inside ? "first" : undefined);
    setStop(to);
    buttons()[to]?.focus();
  };
  const side = (key: string) =>
    (key === "ArrowRight" ? 1 : -1) * (bar.current && getComputedStyle(bar.current).direction === "rtl" ? -1 : 1);
  const close = () => {
    setOpen(null);
    anchor.current?.focus();
  };
  return (
    <>
      <div
        {...props}
        ref={bar}
        role="menubar"
        aria-label={label}
        {...dress(
          { accent, theme, motion, corners, className, style },
          "flex w-fit max-w-full items-center gap-0.5 overflow-x-auto [scrollbar-width:none]",
          sizes[size],
          variant === "card" && cn(panel, "rounded-[min(0.75rem,var(--btn-corner))] p-1"),
        )}
      >
        {menus.map((menu, index) => (
          <button
            key={index}
            type="button"
            role="menuitem"
            data-menu=""
            aria-haspopup="menu"
            aria-expanded={open === index}
            aria-controls={open === index ? `${id}-menu` : undefined}
            tabIndex={stop === index ? 0 : -1}
            onClick={() => (open === index ? close() : show(index))}
            onPointerEnter={(event) => event.pointerType !== "touch" && open !== null && open !== index && show(index)}
            onKeyDown={(event) => {
              const act = {
                ArrowRight: () => walk(side(event.key), false),
                ArrowLeft: () => walk(side(event.key), false),
                ArrowDown: () => show(index, "first"),
                ArrowUp: () => show(index, "last"),
                Enter: () => show(index, "first"),
                " ": () => show(index, "first"),
                Home: () => walk(-stop, false),
                End: () => walk(menus.length - 1 - stop, false),
              }[event.key];
              if (!act) return;
              event.preventDefault();
              act();
            }}
            className={cn(
              "h-(--tall) shrink-0 cursor-pointer rounded-[min(0.5rem,var(--btn-corner))] px-2.5 font-medium whitespace-nowrap hover:bg-(--btn-soft) aria-expanded:bg-(--btn-soft-hover)",
              lineInside,
            )}
          >
            {menu.label}
          </button>
        ))}
      </div>
      {open !== null && menus[open] && (
        <Panel
          key={open}
          id={`${id}-menu`}
          label={menus[open].label}
          anchor={anchor}
          panel={panelOf}
          still={still}
          looks={{ accent, theme, motion, corners }}
          onClose={() => setOpen(null)}
          onSide={(key) => walk(side(key), true)}
        >
          {menus[open].items.map((item, index) =>
            item === "line" ? (
              <div key={index} role="separator" className="mx-2.5 my-1 h-px bg-(--btn-line)" />
            ) : (
              <Row key={index} item={item} index={index} close={close} looks={{ accent, theme, motion, corners }} />
            ),
          )}
        </Panel>
      )}
    </>
  );
}

type PanelProps = {
  id: string;
  label: string;
  anchor: RefObject<HTMLElement | null>;
  panel: RefObject<HTMLDivElement | null>;
  still: boolean;
  looks: Look;
  onClose: () => void;
  onSide: (key: string) => void;
  children: ReactNode;
};

function Panel({ id, label, anchor, panel, still, looks, onClose, onSide, children }: PanelProps) {
  const keys = useMenuKeys();
  useFadeAway(panel, true);
  usePopup(anchor, panel, { open: true, onClose, gap: 6 });
  return (
    <div
      ref={panel}
      id={id}
      popover="manual"
      role="menu"
      aria-label={label}
      onKeyDown={(event) => {
        if (event.defaultPrevented) return;
        if (/^Arrow(Left|Right)$/.test(event.key)) {
          event.preventDefault();
          onSide(event.key);
        } else if (event.key === "Tab") onClose();
        else keys(event);
      }}
      {...dress(looks, popupShape(still), "min-w-52 p-1")}
    >
      {children}
    </div>
  );
}
