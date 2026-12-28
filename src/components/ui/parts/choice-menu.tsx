"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useFadeAway } from "@/hooks/use-fade-away";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Button } from "../button";
import { useStill } from "./button-parts";
import type { ButtonVariant } from "./button-props";
import { dress } from "./dress";
import { MenuRow, useMenuKeys, type MenuItem } from "./menu-parts";
import { popupShape, usePopup } from "./popup";
import { CheckIcon, ChevronDownIcon } from "./signs";

export type MenuChoice = { value: string; label: string; icon?: ReactNode; disabled?: boolean };

/** A small button that says which one it is, with a menu to pick another. For a choice inside of something larger. */
export function ChoiceMenu({
  label,
  value,
  choices,
  onChoose,
  more = [],
  looks,
  variant = "quiet",
  disabled,
  align = "end",
  className,
}: {
  /** What is chosen, for screen readers. */ label: string;
  value?: string;
  choices: readonly MenuChoice[];
  onChoose: (value: string) => void;
  /** Things to do, under a line. */ more?: readonly MenuItem[];
  looks: Look;
  variant?: ButtonVariant;
  disabled?: boolean;
  align?: "start" | "end";
  className?: string;
}) {
  const id = useId();
  const anchor = useRef<HTMLSpanElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const still = useStill(looks.motion);
  const keys = useMenuKeys();
  useFadeAway(panel, open);
  usePopup(anchor, panel, { open, onClose: () => setOpen(false), align, gap: 4 });
  useEffect(() => {
    if (open)
      (
        panel.current?.querySelector<HTMLElement>("[aria-checked=true]") ??
        panel.current?.querySelector<HTMLElement>("[data-item]")
      )?.focus({ preventScroll: true });
  }, [open]);
  const press = (act?: () => void) => {
    setOpen(false);
    anchor.current?.querySelector("button")?.focus({ preventScroll: true });
    act?.();
  };
  const now = choices.find((choice) => choice.value === value);
  return (
    <>
      <span ref={anchor} className="inline-flex max-w-full shrink-0">
        <Button
          {...looks}
          size="small"
          variant={variant}
          disabled={disabled}
          aria-label={`${label}: ${now?.label ?? value ?? ""}`}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={open ? id : undefined}
          className={className}
          onClick={() => setOpen(!open)}
          onKeyDown={(event) =>
            event.key === "ArrowDown" && (event.preventDefault(), event.stopPropagation(), setOpen(true))
          }
        >
          <span className="inline-flex max-w-full items-center gap-1.5">
            {now?.icon}
            <span className="truncate">{now?.label ?? value}</span>
            <ChevronDownIcon className="size-3.5! text-(--btn-muted)" />
          </span>
        </Button>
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
          {...dress(looks, popupShape(still), "min-w-40 p-1")}
        >
          {choices.map((choice, index) => (
            <MenuRow
              key={choice.value}
              item={choice}
              index={index}
              role="menuitemradio"
              checked={choice.value === value}
              end={<CheckIcon aria-hidden className={cn("size-3.5!", choice.value !== value && "invisible")} />}
              onPress={() => press(() => onChoose(choice.value))}
            />
          ))}
          {more.length > 0 && <div role="separator" className="mx-2.5 my-1 h-px bg-(--btn-line)" />}
          {more.map((item, index) => (
            <MenuRow key={item.label} item={item} index={choices.length + index} onPress={() => press(item.onSelect)} />
          ))}
        </div>
      )}
    </>
  );
}
