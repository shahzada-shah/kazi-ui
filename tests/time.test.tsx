import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { AvailabilityEditor } from "@/components/ui/availability-editor";
import { Countdown } from "@/components/ui/countdown";
import { spansOn } from "@/components/ui/parts/agenda";
import { Scheduler } from "@/components/ui/scheduler";
import { expectReadable } from "./setup";

const events = [
  { id: "a", title: "Bay line", start: "2026-06-22T09:00", end: "2026-06-22T10:30", detail: "Pier 2" },
  { id: "b", title: "Crew", start: "2026-06-22T10:00", end: "2026-06-22T11:00" },
  { id: "c", title: "Coast line", start: "2026-06-24T10:15", end: "2026-06-24T12:00" },
];
afterEach(() => vi.useRealTimers());

it("puts events at the same time beside each other", () => {
  expect(spansOn(events, "2026-06-22").map(({ lane, lanes }) => [lane, lanes])).toEqual([
    [0, 2],
    [1, 2],
  ]);
  const night = [{ id: "n", title: "Night", start: "2026-06-22T22:00", end: "2026-06-23T02:00" }];
  expect(spansOn(night, "2026-06-23").map(({ from, to }) => [from, to])).toEqual([[0, 120]]);
  expect(spansOn([{ ...night[0], end: "2026-06-23T00:00" }], "2026-06-23")).toEqual([]);
});

it("shows a week, goes between days with the keys, and to another week", async () => {
  const user = userEvent.setup();
  const press = vi.fn();
  const date = vi.fn();
  render(<Scheduler defaultDate="2026-06-24" events={events} onEventPress={press} onDateChange={date} />);
  expect(screen.getByRole("heading").textContent).toBe("Jun 21 – 27, 2026");
  const first = screen.getByRole("button", { name: "Bay line, Jun 22, 9:00 AM – 10:30 AM, Pier 2" });
  first.focus();
  await user.keyboard("{ArrowDown}{ArrowRight}{Enter}");
  expect(press).toHaveBeenLastCalledWith(events[2]);
  await user.keyboard("{ArrowLeft}");
  expect(document.activeElement?.textContent).toContain("Crew");
  await expectReadable();
  await user.click(screen.getByRole("button", { name: "The week after" }));
  expect(date).toHaveBeenLastCalledWith("2026-07-01");
  expect(screen.getByText("Nothing on these days")).toBeTruthy();
});

it("shows one day, and writes times the way a place does", async () => {
  render(<Scheduler view="day" locale="de-DE" defaultDate="2026-06-24" events={events} />);
  expect(screen.getAllByRole("button", { name: /line|Crew/ }).map((each) => each.getAttribute("aria-label"))).toEqual([
    "Coast line, 24. Juni, 10:15 – 12:00",
  ]);
});

it("opens days, adds hours, and says when they overlap", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(<AvailabilityEditor defaultValue={{ 1: [{ from: "09:00", to: "12:00" }] }} onValueChange={change} />);
  const rows = screen.getAllByRole("switch");
  expect(rows).toHaveLength(7);
  await user.click(screen.getByRole("switch", { name: "Sunday" }));
  expect(change).toHaveBeenLastCalledWith({ 0: [{ from: "09:00", to: "17:00" }], 1: [{ from: "09:00", to: "12:00" }] });
  await user.click(screen.getByRole("button", { name: "Add hours to Monday" }));
  expect(change.mock.lastCall![0][1]).toEqual([
    { from: "09:00", to: "12:00" },
    { from: "13:00", to: "16:00" },
  ]);
  const field = screen.getByRole("textbox", { name: "Monday, 2: from" });
  await user.clear(field);
  await user.type(field, "11:00 AM");
  await user.tab();
  expect(screen.getByRole("alert").textContent).toBe("This is at the same time as another one.");
  await expectReadable();
  await user.click(screen.getByRole("button", { name: "Remove Monday, 2" }));
  expect(change.mock.lastCall![0][1]).toEqual([{ from: "09:00", to: "12:00" }]);
  await user.click(screen.getByRole("switch", { name: "Sunday" }));
  expect(change.mock.lastCall![0][0]).toEqual([]);
});

it("counts down, and says once that it is over", async () => {
  vi.useFakeTimers();
  const end = vi.fn();
  const { container } = render(
    <Countdown seconds={61} label="Gate closes in" doneLabel="The gate is closed" onEnd={end} />,
  );
  expect(screen.getByRole("timer", { name: "1 min, 1 sec" })).toBeTruthy();
  act(() => void vi.advanceTimersByTime(2000));
  expect(screen.getByRole("timer", { name: "0 min, 59 sec" })).toBeTruthy();
  expect(within(container).getByRole("status").textContent).toBe("");
  act(() => void vi.advanceTimersByTime(60_000));
  expect(end).toHaveBeenCalledOnce();
  expect(screen.getByRole("status").textContent).toBe("The gate is closed");
  vi.useRealTimers();
  await expectReadable();
});
