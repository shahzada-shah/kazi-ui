/**
 * How much larger something is drawn than its own pixels, in a part of a page with a `zoom` or a scale. What
 * `getBoundingClientRect` says and where a pointer is are measured on the screen, and a style is not. Divide by this
 * before you put one into the other.
 */
export function scaleOf(element: HTMLElement) {
  const own = element.offsetWidth;
  return (own && element.getBoundingClientRect().width / own) || 1;
}

/** The same for what lies over the page, such as a popover. A `zoom` around it still counts there, and a scale does not. */
export const zoomOf = (element: HTMLElement) =>
  (element as HTMLElement & { currentCSSZoom?: number }).currentCSSZoom ??
  (element.parentElement ? scaleOf(element.parentElement) : 1);

/** A box measured on the screen, in the pixels of what stands in it. */
export const shrink = (box: DOMRect, by: number) =>
  by === 1 ? box : new DOMRect(box.x / by, box.y / by, box.width / by, box.height / by);
