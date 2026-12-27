"use client";

import {
  cloneElement,
  isValidElement,
  useEffect,
  useId,
  useRef,
  useState,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import type { Look } from "@/lib/look";
import { Button } from "./button";
import { useStill } from "./parts/button-parts";
import { focusFirst, popupShape, usePopup } from "./parts/popup";
import { dress } from "./parts/dress";
import { Smooth } from "./parts/smooth";

export type PopoverProps = Look & {
  /** What opens it: one element that can be pressed, such as a Button. */
  children?: ReactNode;
  /** What the panel is about. It names the panel for screen readers too. */
  title?: ReactNode;
  /** What is in the panel. A function gets a way to close it. */
  content?: ReactNode | ((close: () => void) => ReactNode);
  /** Names the panel when it has no title. */
  label?: string;
  /** The side it opens on, when there is room. */
  side?: "top" | "bottom";
  /** The edge it lines up with. */
  align?: "start" | "center" | "end";
  /** Grows and shrinks in one calm move when what is in it changes. */
  smooth?: boolean;
  /** Whether it is open, when you keep that yourself. */
  open?: boolean;
  /** Whether it is open at the start. */
  defaultOpen?: boolean;
  /** Runs when it opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Your own classes for the panel. */
  className?: string;
  /** Styles of your own, on the outer element. */
  style?: React.CSSProperties;
};

type Trigger = ReactElement<{ onClick?: (event: MouseEvent<HTMLElement>) => void }>;

export function Popover({
  children,
  title,
  content,
  label,
  side = "bottom",
  align = "start",
  open: given,
  defaultOpen = false,
  onOpenChange,
  smooth = false,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
}: PopoverProps) {
  const id = useId();
  const anchor = useRef<HTMLSpanElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [kept, setKept] = useState(defaultOpen);
  const open = given ?? kept;
  const set = (next: boolean) => {
    setKept(next);
    onOpenChange?.(next);
  };
  usePopup(anchor, panel, { open, onClose: () => set(false), prefer: side, align, gap: 8 });
  // The keyboard goes in with it, when that is how it was opened.
  const [pressed, setPressed] = useState(false);
  useEffect(() => {
    if (open && pressed) panel.current?.focus({ preventScroll: true });
  }, [open, pressed]);

  const still = useStill(motion);
  const trigger = (
    isValidElement(children) ? (
      children
    ) : (
      <Button {...{ accent, theme, motion, corners }} variant="soft">
        {children ?? "Open"}
      </Button>
    )
  ) as Trigger;
  return (
    <>
      <span data-kazi="" ref={anchor} className="inline-flex max-w-full align-middle">
        {cloneElement(trigger, {
          "aria-haspopup": "dialog",
          "aria-expanded": open,
          "aria-controls": id,
          onClick(event: MouseEvent<HTMLElement>) {
            trigger.props.onClick?.(event);
            if (event.defaultPrevented) return;
            setPressed(!open);
            set(!open);
          },
        } as object)}
      </span>
      <div
        ref={panel}
        id={id}
        popover="manual"
        role="dialog"
        tabIndex={-1}
        aria-label={title ? undefined : (label ?? "More")}
        aria-labelledby={title ? `${id}-title` : undefined}
        {...dress(
          { accent, theme, motion, corners, className, style },
          popupShape(still),
          "w-72 max-w-[calc(100vw-1rem)] p-4 leading-normal",
        )}
      >
        {title && (
          <p id={`${id}-title`} className="mb-1 font-semibold tracking-[-0.005em]">
            {title}
          </p>
        )}
        <Smooth on={smooth} still={still}>
          {typeof content === "function"
            ? content(() => {
                set(false);
                focusFirst(document.getElementById(id)?.previousElementSibling as HTMLElement | null);
              })
            : content}
        </Smooth>
      </div>
    </>
  );
}
