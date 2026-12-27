import { act, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Input } from "@/components/ui/input";
import { ListGroup } from "@/components/ui/list-group";
import { Pagination } from "@/components/ui/pagination";
import { Rating } from "@/components/ui/rating";
import { Stepper } from "@/components/ui/stepper";
import { Textarea } from "@/components/ui/textarea";
import { expectReadable } from "./setup";
import userEvent from "@testing-library/user-event";

it("slides one mark to the current page, and never two", async () => {
  const user = userEvent.setup();
  const { container } = render(<Pagination pages={5} />);
  await user.click(screen.getByRole("button", { name: "Page 3" }));
  expect(container.querySelectorAll("[data-mark]").length).toBeLessThanOrEqual(1);
  expect(container.querySelector('[aria-current="page"]')!.textContent).toBe("3");
  await expectReadable();
});

it("keeps the levels a list, with a mark that is only seen", async () => {
  render(<Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Boats" }]} />);
  await expectReadable();
  expect(screen.getAllByRole("listitem")).toHaveLength(2);
  expect(screen.getByText("Boats").closest("[aria-current=page]")).toBeTruthy();
});

it("draws the check of a step that is done, and only that", () => {
  const { container, rerender } = render(<Stepper steps={["One", "Two"]} value={0} />);
  const drawn = () =>
    [...container.querySelectorAll<SVGPathElement>("path[pathLength]")].map((path) => path.style.strokeDashoffset);
  expect(drawn()).toEqual(["1", "1"]);
  rerender(<Stepper steps={["One", "Two"]} value={1} />);
  expect(drawn()).toEqual(["0", "1"]);
});

it("fills stars one after the other, at once without motion", async () => {
  const user = userEvent.setup();
  const { container, rerender } = render(<Rating />);
  await user.click(screen.getByRole("radio", { name: "3 of 5 stars" }));
  const full = () => [...container.querySelectorAll<SVGElement>("[data-full]")];
  expect(full()).toHaveLength(3);
  rerender(<Rating motion="none" />);
  expect(full().every((star) => !star.style.transitionDelay)).toBe(true);
});

it("keeps a row that goes for a moment, out of reach", () => {
  vi.useFakeTimers();
  const row = (id: string) => ({ id, label: id, onPress: () => {} });
  const { container, rerender } = render(<ListGroup items={[row("a"), row("b"), row("c")]} />);
  rerender(<ListGroup items={[row("a"), row("c"), row("d")]} />);
  const rows = () => [...container.querySelectorAll("li:not([role])")];
  expect(rows().map((each) => each.textContent)).toEqual(["a", "b", "c", "d"]);
  expect(rows()[1].hasAttribute("inert")).toBe(true);
  expect(rows()[1].getAttribute("aria-hidden")).toBe("true");
  act(() => void vi.advanceTimersByTime(300));
  expect(rows().map((each) => each.textContent)).toEqual(["a", "c", "d"]);
  // One that comes back while it leaves is there once.
  rerender(<ListGroup items={[row("a")]} />);
  rerender(<ListGroup items={[row("a"), row("c")]} />);
  expect(rows().filter((each) => each.textContent === "c")).toHaveLength(1);
  rerender(<ListGroup motion="none" items={[row("c")]} />);
  act(() => void vi.advanceTimersByTime(300));
  rerender(<ListGroup motion="none" items={[]} />);
  expect(rows()).toHaveLength(0);
  vi.useRealTimers();
});

it("does the same as before for rows without an id", () => {
  const { container, rerender } = render(<ListGroup items={[{ label: "a" }, { label: "b" }]} />);
  rerender(<ListGroup items={[{ label: "b" }]} />);
  expect(container.querySelectorAll("li")).toHaveLength(1);
});

it.each([
  ["Input", Input],
  ["Textarea", Textarea],
] as const)("%s shakes once when an error comes in, and not when it is told not to", (_, Field) => {
  const moved = vi.fn(() => ({ cancel() {}, finished: Promise.resolve() }) as unknown as Animation);
  const before = Element.prototype.animate;
  Element.prototype.animate = moved;
  const sideways = () => moved.mock.calls.filter((call) => /translate/i.test(JSON.stringify(call))).length;
  const { rerender, unmount } = render(<Field label="Email" />);
  rerender(<Field label="Email" error="It needs an @" />);
  expect(sideways()).toBe(1);
  rerender(<Field label="Email" error="It needs a name too" />);
  expect(sideways()).toBe(1);
  unmount();
  moved.mockClear();
  const still = render(<Field label="Email" errorMotion="none" />);
  still.rerender(<Field label="Email" errorMotion="none" error="It needs an @" />);
  expect(sideways()).toBe(0);
  Element.prototype.animate = before;
});
