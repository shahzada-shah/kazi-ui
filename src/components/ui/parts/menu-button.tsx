"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import type { Look } from "@/lib/look";
import { Button } from "../button";
import { useStill } from "./button-parts";
import { MenuRow, useMenuKeys, type MenuItem } from "./menu-parts";
import { popupShape, usePopup } from "./popup";
import { dress } from "./dress";

/** A small round button with a menu, for what can be done with one thing in a list. A line is written as `"line"`. */
export function MenuButton({
  items,
  label,
  icon,
  looks,
  className,
  tabIndex,
}: {
  items: readonly (MenuItem | "line")[];
  label: string;
  icon: ReactNode;
  looks: Look;
  className?: string;
  tabIndex?: number;
}) {
  const id = useId();
  const anchor = useRef<HTMLSpanElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const still = useStill(looks.motion);
  const keys = useMenuKeys();
  usePopup(anchor, panel, { open, onClose: () => setOpen(false), align: "end", gap: 4 });
  useEffect(() => {
    if (open) panel.current?.querySelector<HTMLElement>("[data-item]")?.focus({ preventScroll: true });
  }, [open]);
  const close = () => {
    setOpen(false);
    anchor.current?.querySelector("button")?.focus({ preventScroll: true });
  };
  return (
    <>
      <span ref={anchor} className="inline-flex">
        <Button
          {...looks}
          size="small"
          variant="quiet"
          icon={icon}
          aria-label={label}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={open ? id : undefined}
          tabIndex={tabIndex}
          className={className}
          onClick={() => setOpen(!open)}
          onKeyDown={(event) =>
            event.key === "ArrowDown" && (event.preventDefault(), event.stopPropagation(), setOpen(true))
          }
        />
      </span>
      {open && (
        <div
          ref={panel}
          id={id}
          popover="manual"
          role="menu"
          aria-label={label}
          onKeyDown={(event) => {
            event.stopPropagation();
            if (event.key === "Tab") setOpen(false);
            else keys(event);
          }}
          {...dress(looks, popupShape(still), "min-w-44 p-1")}
        >
          {items.map((item, index) =>
            item === "line" ? (
              <div key={index} role="separator" className="mx-2.5 my-1 h-px bg-(--btn-line)" />
            ) : (
              <MenuRow
                key={index}
                item={item}
                index={index}
                onPress={() => {
                  close();
                  item.onSelect?.();
                }}
              />
            ),
          )}
        </div>
      )}
    </>
  );
}
