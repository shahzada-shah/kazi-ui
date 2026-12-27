"use client";

import { useEffect, useLayoutEffect, type RefObject } from "react";

const useBefore = typeof window === "undefined" ? useEffect : useLayoutEffect;

type Range = {
  /** Where the top of it is when it begins, as a part of the height people see. 1 is the bottom. */
  from: number;
  /** Where its end is when it is done. */
  to: number;
  /** The end that counts for that: its top, or its bottom. */
  edge?: "top" | "bottom";
  /** What is seen before anyone scrolls counts as done. */
  settled?: boolean;
  /** Runs only while this is true. */
  active: boolean;
};

/** The box something scrolls in, or the page. */
function scrollerOf(element: Element) {
  for (let box = element.parentElement; box && box !== document.body; box = box.parentElement)
    if (box.scrollHeight > box.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(box).overflowY)) return box;
  return document.scrollingElement ?? document.documentElement;
}

/** Tells how far something has come while people scroll, from 0 to 1. It always gets to 1 before the scrolling ends. */
export function useScrollPart(
  ref: RefObject<Element | null>,
  onPart: (part: number) => void,
  { from, to, edge = "top", settled = false, active }: Range,
) {
  useBefore(() => {
    const element = ref.current;
    if (!element || !active) return;
    const box = scrollerOf(element);
    const page = box === document.scrollingElement || box === document.documentElement;
    let frame = 0;
    const read = () => {
      frame = 0;
      const high = page ? window.innerHeight : box.clientHeight;
      const top = page ? 0 : box.getBoundingClientRect().top;
      const at = element.getBoundingClientRect();
      const now = box.scrollTop;
      const first = now + at.top - top - from * high;
      const start = Math.max(0, first);
      const end = Math.min(now + at[edge] - top - to * high, box.scrollHeight - high);
      onPart((settled && first <= 0) || end <= start ? 1 : Math.min(1, Math.max(0, (now - start) / (end - start))));
    };
    const soon = () => (frame ||= requestAnimationFrame(read));
    read();
    const target = page ? window : box;
    target.addEventListener("scroll", soon, { passive: true });
    window.addEventListener("resize", soon);
    return () => {
      cancelAnimationFrame(frame);
      target.removeEventListener("scroll", soon);
      window.removeEventListener("resize", soon);
    };
  }, [ref, onPart, from, to, edge, settled, active]);
}
