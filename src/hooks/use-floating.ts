"use client";

import { useLayoutEffect, type RefObject } from "react";

type Options = {
  /** What it hangs from: an element, or a spot such as where someone right-clicked. */
  from: () => DOMRect | undefined;
  align?: "start" | "center" | "end";
  /** The side it takes when both have room. */
  prefer?: "top" | "bottom";
  gap?: number;
  /** Makes it exactly as wide as what it hangs from. */
  matchWidth?: boolean;
  /** Runs when what it hangs from has scrolled out of sight. */
  onLost: () => void;
};

const EDGE = 8;

/**
 * Opens a `popover` panel under something, or over it when there is more room there. `prefer` turns that around.
 * It picks a side once and grows away from it, so a list that gets shorter or longer
 * never makes it jump. The room it has is in `--room`, and the side in `data-side`.
 */
export function useFloating(panelRef: RefObject<HTMLElement | null>, open: boolean, { from, align = "start", prefer = "bottom", gap = 6, matchWidth = false, onLost }: Options) {
  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!open || !panel) return;
    panel.showPopover?.();
    let above: boolean | undefined;

    function place() {
      const rect = from();
      if (!rect || !panel) return;
      const { style } = panel;
      // A phone's keyboard takes room from the bottom.
      const bottom = window.visualViewport ? window.visualViewport.offsetTop + window.visualViewport.height : window.innerHeight;
      if (rect.bottom < 0 || rect.top > window.innerHeight) return onLost();

      if (matchWidth) style.width = `${rect.width}px`;
      const over = rect.top - gap - EDGE;
      const under = bottom - rect.bottom - gap - EDGE;
      if (above === undefined) {
        style.setProperty("--room", "100dvh");
        above = prefer === "top" ? panel.offsetHeight <= over || over > under : panel.offsetHeight > under && over > under;
      }
      style.setProperty("--room", `${Math.max(above ? over : under, 96)}px`);
      panel.dataset.side = above ? "top" : "bottom";
      style.top = above ? "auto" : `${rect.bottom + gap}px`;
      style.bottom = above ? `${window.innerHeight - rect.top + gap}px` : "auto";

      const { offsetWidth: width } = panel;
      const right = (align === "end") !== (getComputedStyle(panel).direction === "rtl");
      const left = align === "center" ? rect.left + (rect.width - width) / 2 : right ? rect.right - width : rect.left;
      style.left = `${Math.max(EDGE, Math.min(left, document.documentElement.clientWidth - width - EDGE))}px`;
    }

    // Follows whatever moves it: scrolling, a resize, or a page that is still sliding in.
    let last = "";
    let frame = 0;
    const follow = () => {
      const rect = from();
      const now = [rect?.x, rect?.y, rect?.width, rect?.height, window.innerWidth, window.innerHeight, window.visualViewport?.height, window.visualViewport?.offsetTop].join();
      if (now !== last) place();
      last = now;
      frame = requestAnimationFrame(follow);
    };
    place();
    follow();
    return () => {
      cancelAnimationFrame(frame);
      panel.hidePopover?.();
    };
    // It places itself again on every move. New functions on each drawing change nothing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, align, prefer, gap, matchWidth]);
}
