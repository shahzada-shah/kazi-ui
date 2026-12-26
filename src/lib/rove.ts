import type { KeyboardEvent } from "react";

const steps: Record<string, number | "first" | "last"> = {
  ArrowRight: 1,
  ArrowDown: 1,
  ArrowLeft: -1,
  ArrowUp: -1,
  Home: "first",
  End: "last",
};

/**
 * Arrow keys, Home and End for a row of items marked with `data-item`.
 * Moves focus, wraps around, and returns the item's name.
 */
export function rove(event: KeyboardEvent<HTMLElement>) {
  let step = steps[event.key];
  if (step === undefined) return null;
  // Right to left, the next one is on the left.
  if (/Left|Right/.test(event.key) && getComputedStyle(event.currentTarget).direction === "rtl") step = -(step as number);
  const items = [
    ...event.currentTarget.querySelectorAll<HTMLElement>(
      "[data-item]:not(:disabled)",
    ),
  ];
  if (items.length === 0) return null;
  event.preventDefault();
  const index = items.indexOf(document.activeElement as HTMLElement);
  const next =
    step === "first"
      ? 0
      : step === "last"
        ? items.length - 1
        : (index + step + items.length) % items.length;
  items[next].focus();
  return items[next].dataset.item ?? null;
}
