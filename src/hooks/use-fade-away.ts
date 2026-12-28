"use client";

import { useLayoutEffect, type RefObject } from "react";
import { stay } from "./leave";

/** The one that is fading now. */
let last: HTMLElement | undefined;
let opened = 0;

/**
 * For a menu that is only on the page while it is open. When it closes, React takes it away at once. This puts it back
 * where it was, out of reach, until it has faded. It goes at once when another one opens. Comes before `usePopup`.
 */
export function useFadeAway(panel: RefObject<HTMLElement | null>, open: boolean) {
  useLayoutEffect(() => {
    const element = panel.current;
    if (!open || !element) return;
    last?.remove();
    const mine = ++opened;
    // It may be off the page already by the time it closes, so what is needed from it is read before that.
    const parent = element.parentElement;
    const time = parseFloat(getComputedStyle(element).transitionDuration);
    let top = 0;
    element.addEventListener("scroll", () => (top = element.scrollTop));
    return () => {
      if (!time || !parent || !element.animate) return;
      queueMicrotask(() => {
        // Still there, gone with all around it, or the next one is open already.
        if (element.isConnected || !parent.isConnected || mine !== opened) return;
        last = element;
        element.removeAttribute("id");
        element.ariaHidden = "true";
        stay(element); // In Safari it may be on its way out already, which would close it too soon.
        element.style.transition = "none";
        element.style.pointerEvents = "none";
        parent.append(element);
        element.showPopover();
        element.scrollTop = top;
        element.animate({ opacity: [1, 0], scale: [1, 0.97] }, { duration: 150, easing: "ease-out" }).onfinish = () =>
          element.remove();
      });
    };
  }, [open, panel]);
}
