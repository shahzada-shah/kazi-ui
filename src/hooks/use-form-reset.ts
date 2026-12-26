"use client";

import { useEffect, useRef, type RefObject } from "react";

/** Runs when the form around an input is put back to how it started, so what is drawn can follow. */
export function useFormReset(input: RefObject<HTMLInputElement | HTMLTextAreaElement | null>, back: () => void) {
  const latest = useRef(back);
  useEffect(() => void (latest.current = back));
  useEffect(() => {
    const form = input.current?.form;
    // The inputs have their first values again once the event is over.
    const reset = () => queueMicrotask(() => latest.current());
    form?.addEventListener("reset", reset);
    return () => form?.removeEventListener("reset", reset);
  }, [input]);
}
