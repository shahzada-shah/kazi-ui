/**
 * Chrome keeps a panel or a dialog on the screen after it has closed, until it has faded. Safari and Firefox take it
 * away at once. There it fades while it is still open, and closes after that. It is `inert` on its way out, so nothing
 * in it can be pressed or read, and its styles for `inert` say how it leaves.
 */
const going = new WeakMap<HTMLElement, ReturnType<typeof setTimeout>>();

/** Keeps one that was on its way out. Says whether it was. */
export function stay(element: HTMLElement) {
  clearTimeout(going.get(element));
  element.inert = false;
  return going.delete(element);
}

export function leave(element: HTMLElement, close: () => void) {
  if (globalThis.CSS?.supports?.("overlay", "auto") ?? true) return close();
  element.inert = true;
  going.set(
    element,
    setTimeout(
      () => {
        stay(element);
        close();
      },
      parseFloat(getComputedStyle(element).transitionDuration) * 1000,
    ),
  );
}
