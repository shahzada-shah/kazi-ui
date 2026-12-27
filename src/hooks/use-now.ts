"use client";

import { useCallback, useRef, useSyncExternalStore } from "react";

/**
 * The time, in milliseconds. It moves on after each `every` milliseconds, or stays when that is 0.
 * Null on the server, which cannot know when the page is read.
 */
export function useNow(every: number): number | null {
  const now = useRef<number | null>(null);
  const subscribe = useCallback(
    (onChange: () => void) => {
      const read = () => {
        now.current = Date.now();
        onChange();
      };
      read();
      if (every <= 0) return () => {};
      const timer = setInterval(read, every);
      return () => clearInterval(timer);
    },
    [every],
  );
  return useSyncExternalStore(
    subscribe,
    () => now.current,
    () => null,
  );
}
