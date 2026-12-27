"use client";

import { useEffect, useState, type RefObject } from "react";

/** Where the active item sits in its list, for a marker that slides to it. */
export function useIndicator(list: RefObject<HTMLElement | null>, active: string) {
  const [box, setBox] = useState<{ left: number; width: number; top: number; height: number } | null>(null);

  useEffect(() => {
    const item = list.current?.querySelector<HTMLElement>(`[data-item="${CSS.escape(active)}"]`);
    if (!item) return;
    // Reports once straight away, then whenever the item changes size.
    const observer = new ResizeObserver(() =>
      setBox({ left: item.offsetLeft, width: item.offsetWidth, top: item.offsetTop, height: item.offsetHeight }),
    );
    observer.observe(item);
    return () => observer.disconnect();
  }, [list, active]);

  return box;
}
