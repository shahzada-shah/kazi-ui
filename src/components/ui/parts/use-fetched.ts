"use client";

import { useEffect, useRef, useState } from "react";
import type { DropdownItems } from "../dropdown-items";
import type { DropdownSource } from "./dropdown-props";

const NO_ITEMS: DropdownItems = [];
/** How long to wait for more letters before asking for items. */
const ASK_MS = 180;

/** Asks for items as someone types. An answer that comes late never replaces a newer one. */
export function useFetched(source: DropdownSource | null, typed: string, wanted: boolean) {
  const [tries, setTries] = useState(0);
  const [result, setResult] = useState<{ to: string; items: DropdownItems; failed: boolean }>({
    to: "",
    items: NO_ITEMS,
    failed: false,
  });
  const query = typed.trim();
  const question = `${tries}:${query}`;
  const latest = useRef(source);
  useEffect(() => {
    latest.current = source;
  });

  const needed = Boolean(source) && wanted && result.to !== question;
  useEffect(() => {
    if (!needed) return;
    const stop = new AbortController();
    const timer = setTimeout(
      () => {
        // A source that fails before it starts counts as one that failed.
        new Promise<DropdownItems>((resolve) => resolve(latest.current!(query, stop.signal))).then(
          (items) => !stop.signal.aborted && setResult({ to: question, items, failed: false }),
          () => !stop.signal.aborted && setResult({ to: question, items: NO_ITEMS, failed: true }),
        );
      },
      query ? ASK_MS : 0,
    );
    return () => {
      clearTimeout(timer);
      stop.abort();
    };
  }, [needed, question, query]);

  return {
    items: result.items,
    failed: result.failed,
    loading: result.to !== question,
    retry: () => setTries(tries + 1),
  };
}
