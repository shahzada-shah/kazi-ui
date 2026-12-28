"use client";

import { useLayoutEffect, type RefObject } from "react";
import { leave, stay } from "./leave";
import { shrink, zoomOf } from "@/lib/scale";

type Options = {
  /** What it hangs from: an element, or a spot such as where someone right-clicked. */
  from: () => DOMRect | undefined;
  align?: "start" | "center" | "end";
  /** The side it takes when both have room. At the start or the end, it stands beside it. */
  prefer?: "top" | "bottom" | "start" | "end";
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
export function useFloating(
  panelRef: RefObject<HTMLElement | null>,
  open: boolean,
  { from, align = "start", prefer = "bottom", gap = 6, matchWidth = false, onLost }: Options,
) {
  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!open || !panel) return;
    if (!stay(panel)) panel.showPopover?.();
    let above: boolean | undefined;

    function place() {
      const on = from();
      if (!on || !panel) return;
      const scale = zoomOf(panel);
      const rect = shrink(on, scale);
      const [wide, high] = [document.documentElement.clientWidth / scale, window.innerHeight / scale];
      const { style } = panel;
      // A phone's keyboard takes room from the bottom.
      const bottom = window.visualViewport
        ? (window.visualViewport.offsetTop + window.visualViewport.height) / scale
        : high;
      if (rect.bottom < 0 || rect.top > high) return onLost();

      if (prefer === "start" || prefer === "end") {
        const { offsetWidth, offsetHeight } = panel;
        const room = [rect.left - gap - EDGE, wide - rect.right - gap - EDGE];
        const wants = Number((prefer === "end") !== (getComputedStyle(panel).direction === "rtl"));
        const right = room[wants] >= offsetWidth || room[wants] >= room[1 - wants] ? wants : 1 - wants;
        panel.dataset.side = "beside";
        style.bottom = "auto";
        style.transformOrigin = right ? "left" : "right";
        style.left = `${right ? rect.right + gap : rect.left - gap - offsetWidth}px`;
        style.top = `${Math.max(EDGE, Math.min(rect.top + (rect.height - offsetHeight) / 2, bottom - offsetHeight - EDGE))}px`;
        return;
      }

      if (matchWidth) style.width = `${rect.width}px`;
      const over = rect.top - gap - EDGE;
      const under = bottom - rect.bottom - gap - EDGE;
      if (above === undefined) {
        style.setProperty("--room", "100dvh");
        above =
          prefer === "top" ? panel.offsetHeight <= over || over > under : panel.offsetHeight > under && over > under;
      }
      style.setProperty("--room", `${Math.max(above ? over : under, 96)}px`);
      panel.dataset.side = above ? "top" : "bottom";
      style.top = above ? "auto" : `${rect.bottom + gap}px`;
      style.bottom = above ? `${high - rect.top + gap}px` : "auto";

      const { offsetWidth: width } = panel;
      const right = (align === "end") !== (getComputedStyle(panel).direction === "rtl");
      const left = align === "center" ? rect.left + (rect.width - width) / 2 : right ? rect.right - width : rect.left;
      const start = Math.max(EDGE, Math.min(left, wide - width - EDGE));
      style.left = `${start}px`;
      // It grows out of the middle of what it hangs from.
      style.transformOrigin = `${Math.min(width, Math.max(0, rect.left + rect.width / 2 - start))}px ${above ? "100%" : "0"}`;
    }

    // Follows whatever moves it: scrolling, a resize, or a page that is still sliding in.
    let last = "";
    let frame = 0;
    const follow = () => {
      const rect = from();
      const now = [
        rect?.x,
        rect?.y,
        rect?.width,
        rect?.height,
        window.innerWidth,
        window.innerHeight,
        window.visualViewport?.height,
        window.visualViewport?.offsetTop,
      ].join();
      if (now !== last) place();
      last = now;
      frame = requestAnimationFrame(follow);
    };
    follow();
    return () => {
      cancelAnimationFrame(frame);
      leave(panel, () => panel.hidePopover?.());
    };
    // It places itself again on every move. New functions on each drawing change nothing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, align, prefer, gap, matchWidth]);
}
