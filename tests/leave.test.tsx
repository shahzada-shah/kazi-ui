import { afterEach, expect, it, vi } from "vitest";
import { leave, stay } from "@/hooks/leave";

const panel = () => {
  const element = document.body.appendChild(document.createElement("div"));
  element.style.transitionDuration = "0.15s";
  return element;
};
const browser = (overlay: boolean) => vi.stubGlobal("CSS", { supports: () => overlay });
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
  document.body.replaceChildren();
});

it("closes at once where the browser itself waits for the fade", () => {
  browser(true);
  const close = vi.fn();
  leave(panel(), close);
  expect(close).toHaveBeenCalledOnce();
});

it("fades first in Safari and Firefox, and nothing in it can be pressed meanwhile", () => {
  browser(false);
  vi.useFakeTimers();
  const close = vi.fn();
  const element = panel();
  leave(element, close);
  expect(close).not.toHaveBeenCalled();
  expect(element.inert).toBe(true);
  vi.advanceTimersByTime(150);
  expect(close).toHaveBeenCalledOnce();
  expect(element.inert).toBe(false);
});

it("stays when it is opened again on its way out", () => {
  browser(false);
  vi.useFakeTimers();
  const close = vi.fn();
  const element = panel();
  leave(element, close);
  expect(stay(element)).toBe(true);
  vi.advanceTimersByTime(500);
  expect(close).not.toHaveBeenCalled();
  expect(element.inert).toBe(false);
  expect(stay(element)).toBe(false);
});

it("closes in a moment when there is no fade", () => {
  browser(false);
  vi.useFakeTimers();
  const close = vi.fn();
  leave(document.body.appendChild(document.createElement("div")), close);
  vi.advanceTimersByTime(0);
  expect(close).toHaveBeenCalledOnce();
});
