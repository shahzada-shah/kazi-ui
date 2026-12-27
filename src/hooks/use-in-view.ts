"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * True while the element is on screen. With `once`, stays true after that.
 * `initial` is the answer until the browser has looked.
 */
export function useInView(
  ref: RefObject<Element | null>,
  { once = false, margin = "0px", initial = false }: { once?: boolean; margin?: string; initial?: boolean } = {},
) {
  const [inView, setInView] = useState(initial);

  useEffect(() => {
    const element = ref.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting && once) observer.disconnect();
      },
      { rootMargin: margin },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, once, margin]);

  return inView;
}
