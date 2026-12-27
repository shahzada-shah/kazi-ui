import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { AppShell } from "@/components/ui/app-shell";
import { Button } from "@/components/ui/button";
import { OverflowList } from "@/components/ui/overflow-list";
import { ScrollShadow } from "@/components/ui/scroll-shadow";
import { Surface } from "@/components/ui/surface";
import { VisuallyHidden } from "@/components/ui/visually-hidden";
import { expectReadable } from "./setup";

const sizes = { width: 0, part: 0 };
const observers = new Set<() => void>();
vi.stubGlobal(
  "ResizeObserver",
  class {
    constructor(private run: () => void) {}
    observe() {
      observers.add(this.run);
    }
    unobserve() {}
    disconnect() {
      observers.delete(this.run);
    }
  },
);
Object.defineProperty(HTMLElement.prototype, "clientWidth", { configurable: true, get: () => sizes.width });
Object.defineProperty(HTMLElement.prototype, "offsetWidth", {
  configurable: true,
  get(this: HTMLElement) {
    return "part" in this.dataset ? sizes.part : "rest" in this.dataset ? 40 : 0;
  },
});
const resize = (width: number) =>
  act(() => {
    sizes.width = width;
    observers.forEach((run) => run());
  });
afterEach(() => {
  sizes.width = 0;
  sizes.part = 0;
});

const shell = (more = {}) => (
  <AppShell
    navbar={{ logo: "Harbor" }}
    sidebar={{ label: "Places", groups: [{ items: [{ label: "Trips", href: "#trips", current: true }] }] }}
    inspector={<p>120 seats</p>}
    {...more}
  >
    The page
  </AppShell>
);

it("wires a bar, a sidebar, a main part and an inspector together", async () => {
  sizes.width = 1200;
  const user = userEvent.setup();
  const away = vi.fn(),
    more = vi.fn();
  render(shell({ onCollapsedChange: away, onInspectorOpenChange: more }));
  await expectReadable();
  expect(screen.getByRole("banner")).toBeTruthy();
  expect(screen.getByRole("complementary", { name: "Details" }).textContent).toBe("120 seats");
  // The first press of Tab leads past everything.
  await user.tab();
  await user.keyboard("{Enter}");
  expect(document.activeElement).toBe(screen.getByRole("main"));
  const side = screen.getByRole("button", { name: "Sidebar" });
  expect(side.getAttribute("aria-expanded")).toBe("true");
  await user.click(side);
  expect(away).toHaveBeenLastCalledWith(true);
  expect(side.getAttribute("aria-expanded")).toBe("false");
  expect(document.getElementById(side.getAttribute("aria-controls")!)?.hasAttribute("inert")).toBe(true);
  await user.click(screen.getByRole("button", { name: "Details" }));
  expect(more).toHaveBeenLastCalledWith(false);
});

it("opens both sides over the page where there is no room", async () => {
  sizes.width = 390;
  const user = userEvent.setup();
  render(shell({ nested: true }));
  expect(screen.queryByRole("main")).toBeNull();
  const side = screen.getByRole("button", { name: "Sidebar" });
  expect(side.getAttribute("aria-expanded")).toBe("false");
  await user.click(side);
  const dialog = screen.getByRole("dialog", { name: "Places" });
  await user.click(within(dialog).getByRole("link", { name: "Trips" }));
  expect(side.getAttribute("aria-expanded")).toBe("false");
  await user.click(screen.getByRole("button", { name: "Details" }));
  expect(within(screen.getByRole("dialog", { name: "Details" })).getByText("120 seats")).toBeTruthy();
  resize(1200);
  expect(screen.queryByRole("dialog")).toBeNull();
});

it("puts what has no room in a menu", async () => {
  const user = userEvent.setup();
  const pressed = vi.fn(),
    changed = vi.fn();
  sizes.part = 60;
  render(
    <OverflowList
      label="Trip"
      onOverflowChange={changed}
      items={["Book", "Share", "Move", "Copy"].map((name) => ({
        label: name,
        onSelect: () => pressed(name),
        content: <Button>{name}</Button>,
      }))}
    />,
  );
  resize(270);
  // 4 × 60 + 3 × 8 = 264, so all of it fits.
  expect(screen.queryByRole("button", { name: /more/ })).toBeNull();
  resize(200);
  const more = screen.getByRole("button", { name: "2 more" });
  expect(changed).toHaveBeenLastCalledWith([
    expect.objectContaining({ label: "Move" }),
    expect.objectContaining({ label: "Copy" }),
  ]);
  await expectReadable();
  await user.click(more);
  expect(screen.getAllByRole("menuitem").map((item) => item.textContent)).toEqual(["Move", "Copy"]);
  await user.keyboard("{ArrowDown}{Enter}");
  expect(pressed).toHaveBeenLastCalledWith("Copy");
  resize(400);
  expect(changed).toHaveBeenLastCalledWith([]);
});

it("keeps as many as it is told to", () => {
  sizes.part = 60;
  render(<OverflowList min={2} items={[{ label: "A" }, { label: "B" }, { label: "C" }]} />);
  resize(50);
  expect(screen.getByRole("button", { name: "1 more" })).toBeTruthy();
});

it("fades only where there is more", async () => {
  render(
    <ScrollShadow label="Stops" size={20}>
      <p>One</p>
    </ScrollShadow>,
  );
  await expectReadable();
  const area = screen.getByRole("region", { name: "Stops" });
  Object.defineProperties(area, { scrollHeight: { value: 300 }, clientHeight: { value: 100 } });
  fireEvent.scroll(area);
  expect([area.dataset.before, area.dataset.after]).toEqual([undefined, "true"]);
  area.scrollTop = 6;
  fireEvent.scroll(area);
  expect(area.style.getPropertyValue("--fade-before")).toBe("6px");
  area.scrollTop = 200;
  fireEvent.scroll(area);
  expect([area.dataset.before, area.dataset.after]).toEqual(["true", undefined]);
});

it("is the element it is asked to be, and says what nobody sees", async () => {
  render(
    <>
      <Surface as="section" aria-label="Next" level="tile">
        9:40
      </Surface>
      <button>
        Read more <VisuallyHidden>about boats</VisuallyHidden>
      </button>
      <VisuallyHidden focusable>
        <a href="#map">Skip the map</a>
      </VisuallyHidden>
    </>,
  );
  expect(screen.getByRole("region", { name: "Next" }).className).not.toContain("border-(--btn-line)");
  expect(screen.getByRole("button", { name: "Read more about boats" })).toBeTruthy();
  expect(screen.getByRole("link").parentElement?.className).toContain("not-focus-within:sr-only");
  await expectReadable();
});
