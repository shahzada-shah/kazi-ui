import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { ListGroup } from "@/components/ui/list-group";

afterEach(() => vi.restoreAllMocks());

/** A row of 400 by 60 under another one, in a part of the page with `zoom: 0.8`. */
function drawnAt(scale: number) {
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(400);
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
    const row = this.matches("[data-glide]");
    return new DOMRect(100, row ? 100 + 60 * scale : 100, 400 * scale, (row ? 60 : 120) * scale);
  });
}

it.each([1, 0.8, 1.5])("puts the surface under a row exactly behind it, drawn at %s", (scale) => {
  drawnAt(scale);
  render(<ListGroup label="Settings" items={[{ id: "a", label: "Alerts", onPress: () => {} }]} />);
  const row = screen.getByRole("button", { name: "Alerts" });
  fireEvent.pointerOver(row, { pointerType: "mouse" });
  const { width, height, translate, opacity } = row.closest("ul")!.querySelector<HTMLElement>("[data-glider]")!.style;
  expect([parseFloat(width), parseFloat(height), opacity]).toEqual([expect.closeTo(400), expect.closeTo(60), "1"]);
  expect(translate.split(" ").map(parseFloat)).toEqual([expect.closeTo(0), expect.closeTo(60)]);
});
