import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import * as all from "@/components/ui/icons/icons";
import { expectReadable } from "./setup";

const { BellIcon, TrashIcon } = all;
const icons = Object.entries(all);
const strokes = (element: Element) => element.querySelector("[stroke-width]")?.getAttribute("stroke-width");

it("draws every icon in both styles, each different from the others", () => {
  const seen = new Set<string>();
  for (const [name, Icon] of icons) {
    expect(name).toBe(Icon.displayName);
    const { container, unmount } = render(<><Icon /><Icon variant="solid" /></>);
    const [outline, solid] = container.querySelectorAll("svg");
    expect(outline.innerHTML, name).not.toBe(solid.innerHTML);
    expect(container.innerHTML, name).not.toMatch(/NaN|undefined|Infinity/);
    seen.add(outline.innerHTML);
    unmount();
  }
  expect(seen.size).toBe(icons.length);
});

it("is hidden from screen readers until it has a name", async () => {
  const { container } = render(<><BellIcon /><button aria-label="Delete"><TrashIcon /></button><BellIcon label="Alerts" /></>);
  expect(container.firstElementChild?.getAttribute("aria-hidden")).toBe("true");
  expect(screen.getAllByRole("img")).toEqual([screen.getByRole("img", { name: "Alerts" })]);
  await expectReadable(container);
});

it("takes a size, a weight and what any svg takes", () => {
  const { container } = render(<BellIcon size="1em" weight="bold" className="mine" data-test="yes" />);
  const svg = container.querySelector("svg")!;
  expect([svg.getAttribute("width"), svg.getAttribute("height"), svg.getAttribute("class"), svg.dataset.test]).toEqual(["1em", "1em", "mine", "yes"]);
  expect(strokes(svg)).toBe("2");
});

it("starts at 24 pixels with regular lines", () => {
  const { container } = render(<BellIcon />);
  expect(container.querySelector("svg")!.getAttribute("width")).toBe("24");
  expect(strokes(container)).toBe("1.5");
});
