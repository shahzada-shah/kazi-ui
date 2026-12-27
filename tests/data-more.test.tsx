import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { CodeBlock } from "@/components/ui/code-block";
import { Gauge } from "@/components/ui/gauge";
import { HeatmapCalendar } from "@/components/ui/heatmap-calendar";
import { KanbanBoard } from "@/components/ui/kanban-board";
import { MeterGroup } from "@/components/ui/meter-group";
import { Roadmap } from "@/components/ui/roadmap";
import { SortableList } from "@/components/ui/sortable-list";
import { Sparkline } from "@/components/ui/sparkline";
import { Stat } from "@/components/ui/stat";
import { TreeTable } from "@/components/ui/tree-table";
import { UptimeBars } from "@/components/ui/uptime-bars";
import { expectReadable } from "./setup";

const board = [
  {
    id: "todo",
    title: "To do",
    cards: [
      { id: "a", title: "Paint" },
      { id: "b", title: "Order" },
    ],
  },
  { id: "doing", title: "Under way", cards: [{ id: "c", title: "Repair" }] },
  { id: "done", title: "Done", cards: [] },
];
const titles = (column: string) =>
  within(screen.getByRole("region", { name: column }))
    .queryAllByRole("button", { name: /^(Paint|Order|Repair)$/ })
    .map((each) => each.textContent);

it("shows a number, its change and its news", async () => {
  const { container } = render(
    <>
      <Stat label="Passengers" value="1,284" change="+12%" since="since May" good />
      <Stat label="Late" value={5} unit="min" change="−2" />
      <Stat label="Same" change="none" />
    </>,
  );
  expect(screen.getByText("Passengers").tagName).toBe("DT");
  expect(screen.getByText("+12%").className).toContain("--btn-green");
  expect(screen.getByText("−2").className).not.toMatch(/red|green/);
  expect(container.querySelectorAll("dl")).toHaveLength(3);
  await expectReadable();
});

it("shows code that scrolls and copies", async () => {
  const user = userEvent.setup();
  render(<CodeBlock file="boats.ts" language="TypeScript" code={"const a = 1;\nconst b = 2;"} />);
  await user.tab();
  await user.click(screen.getByRole("button", { name: "Copy the code" }));
  expect(await navigator.clipboard.readText()).toBe("const a = 1;\nconst b = 2;");
  const code = screen.getByText(/const a/).closest("pre")!;
  expect(code.tabIndex).toBe(0);
  expect(code.textContent).toBe("const a = 1;\nconst b = 2;");
  await expectReadable();
});

it("moves a card with its menu and goes along", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(<KanbanBoard label="Work" defaultValue={board} onValueChange={change} />);
  await expectReadable();
  await user.click(screen.getByRole("button", { name: "Move Paint" }));
  await user.keyboard("{ArrowDown}{Enter}");
  expect(titles("Done")).toEqual(["Paint"]);
  expect(titles("To do")).toEqual(["Order"]);
  expect(change).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("status").textContent).toBe("Paint moved to Done, 1 of 1");
  await user.click(screen.getByRole("button", { name: "Move Order" }));
  expect(screen.getByRole("menuitem", { name: "Move up" }).getAttribute("aria-disabled")).toBe("true");
  await user.keyboard("{Escape}");
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Move Order" }));
});

it("goes from card to card with the arrow keys, and presses one", async () => {
  const user = userEvent.setup();
  const press = vi.fn();
  render(<KanbanBoard defaultValue={board} onCardPress={press} />);
  await user.tab();
  await user.keyboard("{ArrowDown}");
  expect(document.activeElement?.textContent).toBe("Order");
  await user.keyboard("{ArrowRight}");
  expect(document.activeElement?.textContent).toBe("Repair");
  await user.keyboard("{ArrowRight}{Enter}");
  expect(press).toHaveBeenCalledWith(board[1].cards[0], board[1]);
});

it("writes a roadmap in words and lines its bars up", async () => {
  const press = vi.fn();
  const { container, rerender } = render(
    <Roadmap
      label="Summer"
      from="2026-06-01"
      to="2026-06-30"
      onItemPress={press}
      items={[{ id: "1", title: "Paint", start: "2026-06-16", end: "2026-06-30", detail: "Crew" }]}
    />,
  );
  const item = screen.getByRole("button", { name: /Paint/ });
  expect(item.textContent).toMatch(/Jun 16.*30/);
  await userEvent.click(item);
  expect(press).toHaveBeenCalled();
  const bar = container.querySelector<HTMLElement>("li [style*='inset-inline-start: 50%']");
  expect(bar?.style.width).toBe("50%");
  await expectReadable();
  rerender(
    <Roadmap
      label="Summer"
      scale="week"
      from="2026-06-01"
      to="2026-06-28"
      items={[{ id: "1", title: "Paint", start: "2026-06-08", end: "2026-06-12" }]}
    />,
  );
  expect(screen.getByText("Jun 7")).toBeTruthy();
  rerender(<Roadmap />);
  expect(screen.getByText("Nothing planned yet")).toBeTruthy();
});

const stops = [
  { id: "n", label: "North" },
  { id: "m", label: "Market" },
  { id: "l", label: "Light" },
];
const rows = () => screen.getAllByRole("listitem").map((row) => row.textContent);

it("moves a row with the keyboard, puts it down or back", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(<SortableList label="Stops" defaultValue={stops} onValueChange={change} />);
  await expectReadable();
  await user.tab();
  await user.keyboard(" {ArrowDown}");
  expect(rows()).toEqual(["Market", "North", "Light"]);
  expect(screen.getByRole("status").textContent).toBe("North, 2 of 3");
  expect(change).not.toHaveBeenCalled();
  expect(document.activeElement?.getAttribute("aria-label")).toBe("Move North");
  await user.keyboard("{Escape}");
  expect(rows()).toEqual(["North", "Market", "Light"]);
  await user.keyboard("{Enter}{End}{Enter}");
  expect(rows()).toEqual(["Market", "Light", "North"]);
  expect(change).toHaveBeenCalledTimes(1);
  expect(change.mock.calls[0][0].map(({ id }: { id: string }) => id)).toEqual(["m", "l", "n"]);
});

it("moves a row with the mouse and a finger, without dragging", async () => {
  const user = userEvent.setup();
  render(<SortableList defaultValue={stops} />);
  await user.click(screen.getByRole("button", { name: "Move Light" }));
  await user.click(screen.getByRole("button", { name: "Move Light up" }));
  await user.pointer([
    { keys: "[TouchA>]", target: screen.getByRole("button", { name: "Put Light down" }) },
    { keys: "[/TouchA]" },
  ]);
  expect(rows()).toEqual(["North", "Light", "Market"]);
  expect(screen.queryByRole("button", { name: "Move Light up" })).toBeNull();
});

it("opens rows inside rows", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(
    <TreeTable
      caption="Lines"
      columns={[
        { key: "name", name: "Line" },
        { key: "boats", name: "Boats", align: "end" },
      ]}
      rows={[
        {
          name: "Bay",
          boats: 3,
          rows: [
            { name: "Early", boats: 1, rows: [{ name: "First", boats: 1 }] },
            { name: "Late", boats: 2 },
          ],
        },
        { name: "River", boats: 1 },
      ]}
      onExpandedChange={change}
    />,
  );
  expect(screen.getAllByRole("row")).toHaveLength(3);
  await user.click(screen.getByRole("button", { name: "Rows in Bay" }));
  expect(screen.getByRole("rowheader", { name: /Late, in Bay/ })).toBeTruthy();
  screen.getByRole("button", { name: "Rows in Early" }).focus();
  await user.keyboard("{ArrowRight}");
  expect(screen.getByText("First")).toBeTruthy();
  expect(change).toHaveBeenLastCalledWith(["Bay", "Early"]);
  await expectReadable();
  await user.keyboard("{ArrowLeft}");
  expect(screen.queryByText("First")).toBeNull();
});

it("says what a day was and goes from day to day", async () => {
  const user = userEvent.setup();
  const press = vi.fn();
  render(
    <HeatmapCalendar
      label="Swims"
      from="2026-06-01"
      to="2026-06-28"
      format={(value) => `${value} swims`}
      values={[{ day: "2026-06-21", value: 4 }]}
      onDayPress={press}
    />,
  );
  expect(screen.getByRole("grid", { name: "Swims" })).toBeTruthy();
  await user.tab();
  expect(document.activeElement?.getAttribute("aria-label")).toBe("Sun, Jun 28, 2026: 0 swims");
  await user.keyboard("{ArrowLeft}{Enter}");
  expect(press).toHaveBeenCalledWith("2026-06-21", 4);
  await user.keyboard("{Home}{ArrowUp}");
  expect((document.activeElement as HTMLElement).dataset.day).toBe("2026-06-01");
  await expectReadable();
});

it("says where a gauge stands, also past its ends", async () => {
  render(<Gauge label="Fuel" value={130} max={120} format={(value) => `${value} L`} />);
  const gauge = screen.getByRole("meter", { name: "Fuel" });
  expect(gauge.getAttribute("aria-valuenow")).toBe("120");
  expect(gauge.getAttribute("aria-valuetext")).toBe("130 L");
  await expectReadable();
});

it("puts a trend in a sentence", async () => {
  const { container, rerender } = render(<Sparkline label="Visits" values={[4, 9, 2, 7]} />);
  expect(screen.getByRole("img").getAttribute("aria-label")).toBe("Visits: from 4 to 7, lowest 2, highest 9");
  await expectReadable();
  rerender(<Sparkline variant="bar" values={[-2, 3]} />);
  expect(container.querySelectorAll("rect")).toHaveLength(2);
  rerender(<Sparkline />);
  expect(screen.getByRole("img").getAttribute("aria-label")).toBe("Trend: no numbers yet");
});

it("says how each day went", async () => {
  const user = userEvent.setup();
  render(
    <UptimeBars
      label="Shop"
      days={[
        { day: "2026-06-22", status: "up" },
        { day: "2026-06-23", status: "down", note: "power cut" },
        { day: "2026-06-24", status: "unknown" },
      ]}
    />,
  );
  expect(screen.getByText("1 of 2 days without trouble")).toBeTruthy();
  await user.tab();
  await user.keyboard("{ArrowLeft}");
  expect(document.activeElement?.getAttribute("aria-label")).toBe("Jun 23: Down, power cut");
  expect(screen.getByText("Jun 23: Down, power cut")).toBeTruthy();
  await expectReadable();
  act(() => (document.activeElement as HTMLElement).blur());
  fireEvent.pointerEnter(screen.getByRole("button", { name: "Jun 22: No trouble" }));
});

it("shows several levels in words", async () => {
  render(
    <MeterGroup
      label="Boats"
      meters={[
        { label: "Seats", value: 184, max: 240 },
        { label: "Fuel", value: 62 },
      ]}
    />,
  );
  expect(screen.getAllByRole("meter").map((each) => each.getAttribute("aria-valuetext"))).toEqual(["77%", "62%"]);
  await expectReadable();
});
