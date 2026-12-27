import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { CartSummary } from "@/components/ui/cart-summary";
import { ChangelogFeed } from "@/components/ui/changelog-feed";
import { Clock } from "@/components/ui/clock";
import { InfiniteScroll } from "@/components/ui/infinite-scroll";
import { InvoiceCard } from "@/components/ui/invoice-card";
import { Leaderboard } from "@/components/ui/leaderboard";
import { LogoWall } from "@/components/ui/logo-wall";
import { MapView } from "@/components/ui/map-view";
import { isCardNumber } from "@/components/ui/parts/cards-base";
import { PaymentMethods } from "@/components/ui/payment-methods";
import { PriceDisplay } from "@/components/ui/price-display";
import { expectReadable } from "./setup";

afterEach(() => vi.unstubAllGlobals());

it("says a price as one sentence", async () => {
  const { container, rerender } = render(<PriceDisplay value={24} compareAt={30} per="month" />);
  await expectReadable();
  const said = () => container.querySelector(".sr-only")!.textContent;
  expect(said()).toBe("Now $24 per month, was $30, 20% less");
  rerender(<PriceDisplay value={9.5} cents="raised" compareAt={9} />);
  expect(said()).toBe("$9.50");
  expect(container.querySelector("s")).toBeNull();
  rerender(<PriceDisplay value={1250} compareAt={1400} saving="amount" currency="EUR" locale="de-DE" />);
  expect(said()).toContain("150");
});

it("works out a cart while people change it", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(
    <CartSummary
      onItemsChange={change}
      defaultItems={[
        { id: "a", name: "Coat", price: 80, quantity: 1, max: 2 },
        { id: "b", name: "Rope", price: 10, quantity: 2, href: "#rope" },
      ]}
      rows={[
        { label: "Shipping", value: 0 },
        { label: "Tax", value: 8 },
        { label: "Duty", value: "At checkout" },
      ]}
    />,
  );
  await expectReadable();
  expect(screen.getByText("$108.00")).toBeTruthy();
  expect(screen.getByText("Free")).toBeTruthy();
  const coat = screen.getByRole<HTMLInputElement>("spinbutton", { name: "How many: Coat" });
  fireEvent.change(coat, { target: { value: "9" } });
  expect(change.mock.lastCall![0][0].quantity).toBe(2);
  expect(screen.getByText("$188.00")).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Remove Rope" }));
  expect(change.mock.lastCall![0]).toHaveLength(1);
  expect(screen.getByRole("status").textContent).toBe("Rope is out of the cart");
  expect(document.activeElement).toBe(screen.getByRole("list", { name: "Your cart" }));
  await user.click(screen.getByRole("button", { name: "Remove Coat" }));
  expect(screen.getByText("Nothing in it yet")).toBeTruthy();
});

it("checks a new card before it is sent, and forgets it after", async () => {
  const user = userEvent.setup();
  expect(isCardNumber("4242424242424242")).toBe(true);
  expect(isCardNumber("4242424242424241")).toBe(false);
  const add = vi.fn(async () => ({ id: "n", brand: "amex" as const, last4: "0005", expires: "2090-04" }));
  const [main, remove] = [vi.fn(), vi.fn()];
  render(
    <PaymentMethods
      defaultCards={[
        { id: "1", brand: "visa", last4: "4242", expires: "2029-04" },
        { id: "2", brand: "other", last4: "1111", expires: "2028-01" },
      ]}
      onAdd={add}
      onMainChange={main}
      onRemove={remove}
    />,
  );
  await expectReadable();
  await user.click(screen.getByRole("button", { name: "Add a card" }));
  const number = screen.getByRole<HTMLInputElement>("textbox", { name: "Card number" });
  await user.type(number, "378282246310004");
  expect(number.value).toBe("3782 822463 10004");
  await user.click(screen.getByRole("button", { name: "Save card" }));
  expect(add).not.toHaveBeenCalled();
  expect(document.activeElement).toBe(number);
  expect(number.getAttribute("aria-invalid")).toBe("true");
  await expectReadable();
  await user.clear(number);
  await user.type(number, "378282246310005");
  await user.type(screen.getByRole("textbox", { name: "Expires" }), "490");
  expect(screen.getByRole<HTMLInputElement>("textbox", { name: "Expires" }).value).toBe("04 / 90");
  await user.type(screen.getByRole("textbox", { name: "Security code" }), "1234");
  await user.type(screen.getByRole("textbox", { name: "Name on the card" }), "Amira{Enter}");
  expect(add).toHaveBeenCalledWith({
    number: "378282246310005",
    expires: "2090-04",
    code: "1234",
    name: "Amira",
    brand: "amex",
  });
  await waitFor(() => expect(screen.getByText("0005")).toBeTruthy());
  expect(number.value).toBe("");
  await user.click(screen.getByRole("button", { name: "Make default: Card ending in 1111" }));
  expect(main).toHaveBeenLastCalledWith("2");
  await user.click(screen.getByRole("button", { name: "Remove Visa ending in 4242" }));
  await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Remove" }));
  await waitFor(() => expect(remove).toHaveBeenCalledWith("1"));
  await waitFor(() => expect(screen.queryByText("4242")).toBeNull());
});

it("adds up a bill", async () => {
  const user = userEvent.setup();
  const print = vi.fn();
  render(
    <InvoiceCard
      number="K-1"
      status="overdue"
      issued="2026-06-01"
      due="2026-06-30"
      from={{ name: "Ferries" }}
      lines={[{ label: "Ticket", price: 10.5, quantity: 2 }]}
      rows={[{ label: "Discount", value: -1 }]}
      onPrint={print}
    />,
  );
  await expectReadable();
  const bill = screen.getByRole("article", { name: "Invoice K-1" });
  expect(within(bill).getByText("$20.00")).toBeTruthy();
  expect(within(bill).getByRole("rowheader", { name: "Ticket" })).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Print" }));
  expect(print).toHaveBeenCalledOnce();
});

it("opens what is different in a release", async () => {
  const user = userEvent.setup();
  render(
    <ChangelogFeed
      releases={[
        {
          version: "2.0",
          date: "2026-06-01",
          title: "New",
          changes: [
            { kind: "fixed", text: "B" },
            { kind: "added", text: "A" },
          ],
        },
        { version: "1.0", href: "#1", changes: [{ kind: "changed", text: "C" }] },
      ]}
    />,
  );
  await expectReadable();
  const [first, second] = [
    screen.getByRole("button", { name: "What is different in 2.0" }),
    screen.getByRole("button", { name: "What is different in 1.0" }),
  ];
  expect([first, second].map((each) => each.getAttribute("aria-expanded"))).toEqual(["true", "false"]);
  expect(
    screen.getByText("Added").compareDocumentPosition(screen.getByText("Fixed")) & Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy();
  await user.click(second);
  expect(second.getAttribute("aria-expanded")).toBe("true");
  expect(screen.getByRole("link", { name: "1.0" })).toBeTruthy();
});

it("gives the same place to the same value", async () => {
  render(
    <Leaderboard
      me="b"
      metric="Points"
      rows={[
        { id: "a", name: "A", value: 5, before: 3 },
        { id: "b", name: "B", value: 9, before: 1 },
        { id: "c", name: "C", value: 5, before: null },
        { id: "d", name: "D", value: 1, before: 2 },
      ]}
    />,
  );
  await expectReadable();
  const rows = screen.getAllByRole("row").slice(1);
  expect(rows.map((row) => row.querySelector("td")!.textContent)).toEqual(["1", "2", "2", "4"]);
  expect(rows[0].getAttribute("aria-current")).toBe("true");
  expect(rows[1].textContent).toContain("Up 1");
  expect(rows[2].textContent).toContain("New");
  expect(rows[3].textContent).toContain("Down 2");
});

it("names each logo, and keeps a picture that cannot be painted", async () => {
  render(
    <LogoWall
      label="Works with"
      logos={[
        { name: "React", src: "/r.svg" },
        { name: "Vite", href: "#v" },
        { name: "Kazi", logo: <svg /> },
      ]}
    />,
  );
  await expectReadable();
  const picture = screen.getByRole("img", { name: "React" });
  expect(picture.className).toContain("opacity-0");
  fireEvent.error(picture);
  expect(screen.getByRole("img", { name: "React" }).className).toContain("grayscale");
  expect(screen.getByRole("link", { name: "Vite" })).toBeTruthy();
  expect(screen.getByRole("img", { name: "Kazi" })).toBeTruthy();
});

it("tells the time here and elsewhere", async () => {
  const now = Date.UTC(2026, 5, 24, 21, 30, 5);
  const { container, rerender } = render(
    <Clock
      now={now}
      zone="Africa/Nairobi"
      label="Nairobi"
      offset
      seconds
      hours={24}
      cities={[
        { label: "Kolkata", zone: "Asia/Kolkata" },
        { label: "London", zone: "Europe/London" },
      ]}
    />,
  );
  await expectReadable();
  expect(container.querySelector("time")!.textContent).toBe("00:30:05");
  expect(screen.getByText("Nairobi, UTC+3")).toBeTruthy();
  expect(screen.getByText("Today, +2:30 h")).toBeTruthy();
  expect(screen.getByText("Yesterday, −2 h")).toBeTruthy();
  rerender(<Clock now={now} zone="UTC" variant="analog" label="World" hours={12} />);
  expect(screen.getByText(/World: 9:30/)).toBeTruthy();
});

it("brings the next part near the end, and tries again when it did not come", async () => {
  const user = userEvent.setup();
  const seen: ((entries: { isIntersecting: boolean }[]) => void)[] = [];
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(run: (entries: { isIntersecting: boolean }[]) => void) {
        seen.push(run);
      }
      observe() {}
      disconnect() {}
    },
  );
  const load = vi
    .fn()
    .mockResolvedValueOnce(undefined)
    .mockRejectedValueOnce(new Error("no"))
    .mockResolvedValue(undefined);
  const { rerender } = render(
    <InfiniteScroll more onLoadMore={load} maxHeight="10rem" label="Crossings">
      <p>One</p>
    </InfiniteScroll>,
  );
  await expectReadable();
  await act(async () => seen.at(-1)!([{ isIntersecting: true }]));
  expect(load).toHaveBeenCalledTimes(1);
  await act(async () => seen.at(-1)!([{ isIntersecting: true }]));
  expect(screen.getByRole("alert").textContent).toBe("The next part did not come.");
  await user.click(screen.getByRole("button", { name: "Try again" }));
  expect(load).toHaveBeenCalledTimes(3);
  rerender(
    <InfiniteScroll more={false} onLoadMore={load}>
      <p>One</p>
    </InfiniteScroll>,
  );
  expect(screen.getByText("That is all")).toBeTruthy();
});

it("shows places on a map and as a list, all with the keyboard", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  const { container } = render(
    <MapView
      label="Harbor"
      bounds={{ north: 1, south: -1, west: 0, east: 3.2 }}
      onValueChange={change}
      places={[
        { id: "a", name: "West", lat: 0.2, lng: 1, content: "Tickets" },
        { id: "b", name: "North", lat: 0.5, lng: 2 },
      ]}
    >
      <svg />
    </MapView>,
  );
  await expectReadable();
  const map = screen.getByRole("group", { name: "Harbor" });
  const pins = within(map).getByRole("list", { name: "Pins" });
  const [west, north] = [
    within(pins).getByRole("button", { name: "West" }),
    within(pins).getByRole("button", { name: "North" }),
  ];
  const before = west.parentElement!.style.left;
  expect(parseFloat(before)).toBeGreaterThan(20);
  map.focus();
  await user.keyboard("{+}{ArrowRight}");
  expect(west.parentElement!.style.left).not.toBe(before);
  await user.keyboard("0");
  expect(west.parentElement!.style.left).toBe(before);
  west.focus();
  await user.keyboard("{ArrowRight}");
  expect(document.activeElement).toBe(north);
  await user.keyboard("{Enter}");
  expect(change).toHaveBeenLastCalledWith("b");
  await user.keyboard("{Escape}");
  expect(change).toHaveBeenLastCalledWith(null);
  expect(document.activeElement).toBe(north);
  await user.click(
    within(screen.getByRole("list", { name: "Harbor, as a list" })).getByRole("button", { name: "West" }),
  );
  expect(screen.getByRole("dialog", { name: "West" }).textContent).toContain("Tickets");
  await expectReadable();
  expect(container.querySelector("img")).toBeNull();
});
