import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { Compass } from "@/components/ui/compass";
import { Hotbar } from "@/components/ui/hotbar";
import { InventoryGrid } from "@/components/ui/inventory-grid";
import { ScoreCard } from "@/components/ui/score-card";
import { Standings } from "@/components/ui/standings";
import { TierTrack } from "@/components/ui/tier-track";
import { expectReadable } from "./setup";

it("says who won, and adds up the periods in a table", async () => {
  render(
    <ScoreCard
      state="over"
      sides={[
        { name: "Lakeview", score: 88, periods: [40, 48] },
        { name: "Eastgate", score: 94, periods: [50, 44] },
      ]}
    />,
  );
  await expectReadable();
  expect(screen.getByRole("table").textContent).toContain("94");
  const winner = [...document.querySelectorAll("li")].find((side) => side.textContent!.includes("Eastgate"))!;
  expect(winner.textContent).toMatch(/won/i);
});

it("ranks a league by what was won, and by points once there are some", async () => {
  const names = () => screen.getAllByRole("row").flatMap((row) => /Harbor|Hillside/.exec(row.textContent!)?.[0] ?? []);
  const { rerender } = render(
    <Standings
      rows={[
        { id: "a", name: "Harbor", won: 2, lost: 6 },
        { id: "b", name: "Hillside", won: 7, lost: 1 },
      ]}
    />,
  );
  expect(names()).toEqual(["Hillside", "Harbor"]);
  await expectReadable();
  rerender(
    <Standings
      rows={[
        { id: "a", name: "Harbor", won: 2, lost: 6, points: 9 },
        { id: "b", name: "Hillside", won: 7, lost: 1, points: 3 },
      ]}
    />,
  );
  expect(names()).toEqual(["Harbor", "Hillside"]);
});

const bag = [
  { id: "tent", name: "Tent", at: [0, 0], size: [2, 2] },
  { id: "key", name: "Key", at: [3, 0] },
] as const;

it("lifts an item, moves it with the arrow keys and puts it down where it fits", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(<InventoryGrid columns={4} rows={3} defaultItems={bag} onItemsChange={change} />);
  await expectReadable();
  const key = () => screen.getByRole("button", { name: /^Key/ });
  act(() => key().focus());
  await user.keyboard("{Enter}{ArrowLeft}{ArrowLeft}");
  expect(screen.getByRole("status").textContent).toBe("column 2, row 1, does not fit");
  await user.keyboard("{Enter}");
  expect(change).not.toHaveBeenCalled();
  await user.keyboard("{Enter}{ArrowDown}{ArrowDown}{Enter}");
  expect(change.mock.lastCall![0].find(({ id }: { id: string }) => id === "key").at).toEqual([3, 2]);
  await user.keyboard("{Enter}{ArrowUp}{Escape}");
  expect(change).toHaveBeenCalledTimes(1);
  expect(key().getAttribute("aria-label")).toBe("Key, column 4, row 3");
});

it("drags an item by whole cells", () => {
  const change = vi.fn();
  render(<InventoryGrid columns={4} rows={3} defaultItems={bag} onItemsChange={change} />);
  vi.spyOn(screen.getByRole("list"), "getBoundingClientRect").mockReturnValue({ width: 200 } as DOMRect);
  const key = screen.getByRole("button", { name: /^Key/ });
  fireEvent.pointerDown(key, { clientX: 0, clientY: 0, pointerId: 1 });
  fireEvent.pointerMove(window, { clientX: 4, clientY: 96, pointerId: 1 });
  fireEvent.pointerUp(window, { clientX: 4, clientY: 96, pointerId: 1 });
  expect(change.mock.lastCall![0].find(({ id }: { id: string }) => id === "key").at).toEqual([3, 2]);
});

it("picks from the hotbar by key, but not while someone types", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(
    <>
      <input aria-label="Name" />
      <Hotbar
        listens
        onValueChange={change}
        items={[
          { id: "map", name: "Map" },
          { id: "flare", name: "Flare", count: 2 },
          null,
          { id: "key", name: "Key", count: 0 },
        ]}
      />
    </>,
  );
  await expectReadable();
  await user.keyboard("2");
  expect(change).toHaveBeenLastCalledWith("flare");
  await user.keyboard("34");
  await user.type(screen.getByRole("textbox"), "1");
  expect(change).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("radio", { name: "Flare, 2" }).getAttribute("aria-checked")).toBe("true");
});

it("tells the short way to turn", async () => {
  render(
    <Compass
      heading={350}
      marks={[
        { id: "pier", label: "Pier", bearing: 10, distance: "80 m" },
        { id: "car", label: "Car", bearing: 260 },
      ]}
    />,
  );
  expect(screen.getByRole("img").getAttribute("aria-label")).toBe(
    "Compass: 350 degrees, N. Pier 20 degrees to the right, 80 m. Car 90 degrees to the left",
  );
  await expectReadable();
});

it("counts a tier only once everything it takes is there", async () => {
  const user = userEvent.setup();
  const tiers = (met: boolean) => [
    { name: "Guest", at: 0, gives: ["Book online"] },
    { name: "Regular", at: 100, needs: [{ label: "Ten trips", value: "7 of 10", met }], gives: ["Early boarding"] },
    { name: "Captain", at: 500 },
  ];
  const { rerender } = render(<TierTrack value={120} tiers={tiers(false)} />);
  await expectReadable();
  expect(document.querySelector("[aria-current=step]")!.textContent).toContain("Guest");
  expect(screen.getByRole("region", { name: "Regular" }).textContent).toContain("7 of 10");
  rerender(<TierTrack value={120} tiers={tiers(true)} />);
  expect(document.querySelector("[aria-current=step]")!.textContent).toContain("Regular");
  await user.click(screen.getByRole("button", { name: /Guest/ }));
  expect(screen.getByRole("region", { name: "Guest" }).textContent).toContain("Book online");
});
