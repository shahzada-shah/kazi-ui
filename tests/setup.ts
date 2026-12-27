import { cleanup } from "@testing-library/react";
import { run } from "axe-core";
import { afterEach, expect } from "vitest";

afterEach(cleanup);

if (typeof window !== "undefined") {
  // What a browser has and the test page does not.
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    addEventListener() {},
    removeEventListener() {},
  })) as unknown as typeof window.matchMedia;
  window.CSS ??= {} as typeof CSS;
  window.CSS.escape ??= (text: string) => text.replace(/["\\]/g, "\\$&");
  Element.prototype.animate ??= () => ({ cancel() {}, finished: Promise.resolve() }) as unknown as Animation;
  Element.prototype.getAnimations ??= () => [];
  Element.prototype.scrollIntoView ??= () => {};
  globalThis.PointerEvent ??= class extends MouseEvent {} as unknown as typeof PointerEvent;

  HTMLElement.prototype.showPopover ??= function () {
    this.style.display = "flex";
  };
  HTMLElement.prototype.hidePopover ??= function () {
    this.style.display = "";
  };
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  // The page behind is not blocked here, and Escape is sent by the test.
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.open = true;
    this.querySelector<HTMLElement>("input, textarea, button")?.focus();
  };
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
    if (!this.open) return;
    this.open = false;
    this.dispatchEvent(new Event("close"));
  };
}

/** Fails when a screen reader would have trouble. Colors are checked with the package. */
export async function expectReadable(element: Element = document.body) {
  const { violations } = await run(element, {
    rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
  });
  expect(
    violations.map(({ id, nodes }) => `${id}: ${nodes.map(({ html }) => html.slice(0, 200)).join(" | ")}`),
  ).toEqual([]);
}
