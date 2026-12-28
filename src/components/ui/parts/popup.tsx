"use client";

import { useEffect, useRef, type RefObject } from "react";
import { useFloating } from "@/hooks/use-floating";
import { cn } from "@/lib/cn";
import { edged } from "./button-parts";

type Options = {
  open: boolean;
  /** Runs when it should close: on Escape, a press outside, or when the keyboard moves on. */
  onClose: () => void;
  align?: "start" | "center" | "end";
  prefer?: "top" | "bottom";
  gap?: number;
  matchWidth?: boolean;
  /** The part of it that the panel stands beside, and that gets the focus back. Left out, it is all of it. */
  spot?: RefObject<HTMLElement | null>;
};

/** A small panel beside what opened it. Escape and a press outside close it, and Escape gives the focus back. */
export function usePopup(
  anchor: RefObject<HTMLElement | null>,
  panel: RefObject<HTMLElement | null>,
  { open, onClose, spot = anchor, ...place }: Options,
) {
  const close = useRef(onClose);
  useEffect(() => void (close.current = onClose));
  useFloating(panel, open, {
    ...place,
    from: () => (spot.current?.closest("[data-box]") ?? spot.current)?.getBoundingClientRect(),
    onLost: () => close.current(),
  });

  useEffect(() => {
    if (!open) return;
    const inside = (target: Element | null) => panel.current?.contains(target) || anchor.current?.contains(target);
    const key = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      // Only this goes, not the dialog it may be in.
      event.preventDefault();
      event.stopPropagation();
      close.current();
      if (!inside(document.activeElement) || panel.current?.contains(document.activeElement)) focusFirst(spot.current);
    };
    const away = (event: Event) => !inside(event.target as Element) && close.current();
    // Safari gives the focus to what is around a button that is pressed. That is not a move away from it.
    const moved = (event: Event) => !(event.target as Element).contains(anchor.current) && away(event);
    document.addEventListener("keydown", key, true);
    document.addEventListener("pointerdown", away, true);
    document.addEventListener("focusin", moved);
    return () => {
      document.removeEventListener("keydown", key, true);
      document.removeEventListener("pointerdown", away, true);
      document.removeEventListener("focusin", moved);
    };
  }, [open, anchor, spot, panel]);
}

export const reachable =
  'a[href], :is(button, input, textarea, select):not(:disabled), [tabindex]:not([tabindex="-1"])';

/** Puts the focus on an element, or on the first thing in it that takes it. */
export function focusFirst(element: HTMLElement | null) {
  if (!element) return;
  (element.matches(reachable) ? element : element.querySelector<HTMLElement>(reachable))?.focus({
    preventScroll: true,
  });
}

/** The panel. It is a `popover`, so nothing on the page cuts it off. */
export const popupShape = (still: boolean) =>
  cn(
    "fixed inset-auto m-0! hidden max-h-(--room) overflow-y-auto overscroll-contain rounded-[min(0.875rem,var(--btn-corner))] text-start text-sm text-(--btn-text) outline-none [scrollbar-width:thin] open:block",
    edged,
    "[--fill:var(--btn-float)]",
    !still &&
      "scale-[0.96] opacity-0 transition-[opacity,scale,display,overlay] transition-discrete duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] open:scale-100 open:opacity-100 open:duration-200 starting:open:scale-[0.96] starting:open:opacity-0",
  );

/** A row in such a panel. */
export const popupRow =
  "flex w-full items-center gap-2.5 rounded-[min(0.5rem,var(--btn-corner))] px-2.5 py-1.5 text-start text-inherit no-underline outline-none hover:bg-(--btn-soft) focus-visible:bg-(--btn-soft-hover) [&_svg]:size-4 [&_svg]:shrink-0";
