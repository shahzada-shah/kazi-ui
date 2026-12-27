import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { Calendar } from "@/components/ui/calendar";
import { Navbar } from "@/components/ui/navbar";
import { NotificationBell, NotificationCenter } from "@/components/ui/notification-center";
import { Tabs } from "@/components/ui/tabs";
import { expectReadable } from "./setup";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it("keeps a Navbar at the top, and marks it once something is under it", async () => {
  let gone = 0;
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    const top = this.tagName === "HEADER" ? 0 : -gone;
    return { top, bottom: top + 56, left: 0, right: 100, width: 100, height: 56, x: 0, y: top, toJSON: () => ({}) };
  });
  const { container } = render(
    <Navbar sticky logo="Harbor" announcement="Night boats are back." items={[{ label: "Trips", href: "#trips" }]} />,
  );
  const bar = container.querySelector("header") as HTMLElement;
  expect(screen.getByRole("complementary", { name: "News" }).textContent).toBe("Night boats are back.");
  expect(bar.dataset.moved).toBeUndefined();
  gone = 200;
  act(() => void fireEvent.scroll(window));
  expect(bar.dataset.moved).toBe("true");
  gone = 0;
  act(() => void fireEvent.scroll(window));
  expect(bar.dataset.moved).toBeUndefined();
  await expectReadable();
});

it("opens the search from a Navbar", async () => {
  const open = vi.fn();
  render(<Navbar variant="floating" logo="Harbor" onSearch={open} searchKeys="⌘K" />);
  const [wide, small] = screen.getAllByRole("button", { name: /Search/ });
  await userEvent.click(wide);
  await userEvent.click(small);
  expect(open).toHaveBeenCalledTimes(2);
  await expectReadable();
});

it("goes through tabs that do not fit with a button at each side", async () => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(private run: () => void) {}
      observe() {
        this.run();
      }
      disconnect() {}
    },
  );
  vi.spyOn(Element.prototype, "scrollWidth", "get").mockReturnValue(600);
  vi.spyOn(Element.prototype, "clientWidth", "get").mockReturnValue(200);
  const go = vi.fn();
  Element.prototype.scrollTo ??= () => {};
  Element.prototype.scrollBy = go;
  const { container } = render(<Tabs arrows label="Places" items={["Home", "Map", "Files"]} />);
  const [before, after] = container.querySelectorAll<HTMLButtonElement>("button[aria-hidden]");
  expect([before.disabled, after.disabled]).toEqual([true, false]);
  fireEvent.click(after);
  expect(go).toHaveBeenCalledWith({ left: 140, behavior: "smooth" });
  const row = screen.getByRole("tablist");
  row.scrollLeft = 400;
  fireEvent.scroll(row);
  expect([before.disabled, after.disabled]).toEqual([false, true]);
  // The keyboard goes from tab to tab, and never to the buttons.
  await userEvent.tab();
  await userEvent.keyboard("{End}");
  expect(screen.getByRole("tab", { name: "Files" }).getAttribute("aria-selected")).toBe("true");
  await expectReadable();
});

it("leaves the buttons out when the tabs fit", () => {
  const { container } = render(<Tabs arrows label="Places" items={["Home", "Map"]} />);
  expect(container.querySelectorAll("button[aria-hidden]")).toHaveLength(0);
});

it("shows one week, and opens into its month", async () => {
  const user = userEvent.setup();
  const pick = vi.fn();
  render(<Calendar variant="strip" defaultValue="2026-06-24" onValueChange={pick} />);
  const days = () => document.querySelectorAll('[data-page="now"] [data-day]');
  expect([...days()].map((day) => day.getAttribute("data-day"))).toEqual([
    "2026-06-21",
    "2026-06-22",
    "2026-06-23",
    "2026-06-24",
    "2026-06-25",
    "2026-06-26",
    "2026-06-27",
  ]);
  await user.click(screen.getByRole("button", { name: "Next" }));
  expect(days()[0].getAttribute("data-day")).toBe("2026-06-28");
  await user.click(days()[2]);
  expect(pick).toHaveBeenLastCalledWith("2026-06-30");
  const title = screen.getByRole("button", { name: /^(June|July) \d+$/ });
  await user.click(title);
  expect(title.getAttribute("aria-expanded")).toBe("true");
  expect(days()).toHaveLength(42);
  await user.click(title);
  expect(days()).toHaveLength(7);
  await expectReadable();
});

it("opens the news from a bell, and says how many are new", async () => {
  const user = userEvent.setup();
  const { rerender } = render(
    <NotificationBell count={3}>
      <NotificationCenter items={[{ id: "1", title: "Pier 4", unread: true }]} />
    </NotificationBell>,
  );
  await user.click(screen.getByRole("button", { name: "Notifications, 3 unread" }));
  expect(screen.getByRole("heading", { name: "Notifications" })).toBeTruthy();
  await expectReadable();
  await user.keyboard("{Escape}");
  rerender(<NotificationBell count={0} />);
  expect(screen.getByRole("button", { name: "Notifications" })).toBeTruthy();
  rerender(<NotificationBell count={140} />);
  expect(screen.getByRole("button", { name: "Notifications, 99+ unread" })).toBeTruthy();
});
