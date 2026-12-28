let observer: IntersectionObserver | undefined;

/**
 * A ref for an element with an entrance or a motion that goes on. While it is out of sight it has
 * `data-away`, and the rules in look.css hold everything in it still. One watcher serves the whole page.
 */
export function onScreen(element: Element | null) {
  if (!element || typeof IntersectionObserver === "undefined") return;
  observer ??= new IntersectionObserver((entries, watcher) => {
    for (const { target, isIntersecting } of entries) {
      target.toggleAttribute("data-away", !isIntersecting);
      // Gone from the page: nothing to watch any more.
      if (!target.isConnected) watcher.unobserve(target);
    }
  });
  observer.observe(element);
}
