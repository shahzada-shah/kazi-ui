"use client";

import { useState } from "react";

/** Keeps a value, or follows the one it is given. The app hears of every change. */
export function useKept<Value>(given: Value | undefined, start: Value, onChange?: (value: Value) => void) {
  const [kept, setKept] = useState(start);
  return [
    given === undefined ? kept : given,
    (next: Value) => {
      setKept(next);
      onChange?.(next);
    },
  ] as const;
}
