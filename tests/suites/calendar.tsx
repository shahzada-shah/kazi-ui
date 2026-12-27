import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Calendar as Free } from "@/components/ui/calendar";
import { expectReadable } from "../setup";

/** The button of a day in June 2026, or of another month. */
export const day = (date: number, month = 6) =>
  document.querySelector<HTMLElement>(
    `[data-page="now"] [data-day="2026-${String(month).padStart(2, "0")}-${String(date).padStart(2, "0")}"]`,
  )!;
export const focused = () => (document.activeElement as HTMLElement).dataset.day;
export const grid = () => within(document.querySelector<HTMLElement>('[data-page="now"]')!).getByRole("grid");

// Wednesday, June 24, 2026. The clock keeps running, so nothing that waits gets stuck.
beforeEach(() => void vi.useFakeTimers({ toFake: ["Date"], now: new Date(2026, 5, 24, 12) }));
afterEach(() => void vi.useRealTimers());

export const calendarSuite = (name: string, Calendar: typeof Free) =>
  describe(name, () => {
    it("picks a day with the mouse", async () => {
      const user = userEvent.setup();
      const change = vi.fn();
      render(<Calendar name="due" onValueChange={change} />);
      expect(grid().getAttribute("aria-label")).toContain("June 2026");
      expect(day(24).getAttribute("aria-current")).toBe("date");
      await expectReadable();
      await user.click(day(10));
      expect(change).toHaveBeenCalledExactlyOnceWith("2026-06-10");
      expect(day(10).closest("[role=gridcell]")!.getAttribute("aria-selected")).toBe("true");
      expect(document.querySelector<HTMLInputElement>("input[name=due]")!.value).toBe("2026-06-10");
    });

    it("says the day its icon shows", () => {
      render(<Calendar variant="field" label="Due" defaultValue="2026-06-10" />);
      expect(screen.getByRole("button", { name: "Open the calendar, 10" })).toBeTruthy();
    });

    it("stays on the month when a neighbor of it is picked", async () => {
      const user = userEvent.setup();
      const change = vi.fn();
      render(<Calendar onValueChange={change} />);
      await user.click(day(2, 7));
      expect(change).toHaveBeenCalledExactlyOnceWith("2026-07-02");
      expect(grid().getAttribute("aria-label")).toContain("June 2026");
    });

    it("moves with the keys, across months too", async () => {
      const user = userEvent.setup();
      const change = vi.fn();
      const month = vi.fn();
      render(<Calendar onValueChange={change} onMonthChange={month} />);
      await user.click(day(24));
      change.mockClear();
      for (const [key, to] of [
        ["{ArrowRight}", "2026-06-25"],
        ["{ArrowUp}", "2026-06-18"],
        ["{Home}", "2026-06-14"],
        ["{End}", "2026-06-20"],
        ["{ArrowLeft}", "2026-06-19"],
        ["{ArrowDown}{ArrowDown}", "2026-07-03"],
        ["{PageDown}", "2026-08-03"],
        ["{Shift>}{PageUp}{/Shift}", "2025-08-03"],
      ]) {
        await user.keyboard(key);
        await waitFor(() => expect(focused(), key).toBe(to));
      }
      expect(month).toHaveBeenLastCalledWith("2025-08-01");
      expect(change).not.toHaveBeenCalled();
      await user.keyboard("{Enter}");
      expect(change).toHaveBeenCalledExactlyOnceWith("2025-08-03");
      await user.keyboard("{Delete}");
      expect(change).toHaveBeenLastCalledWith(null);
    });

    it("goes the other way in a language written from right to left", async () => {
      const user = userEvent.setup();
      render(<Calendar locale="he-IL" />);
      await user.click(day(24));
      await user.keyboard("{ArrowLeft}");
      expect(focused()).toBe("2026-06-25");
    });

    it("turns the page with its buttons, up to its limits", async () => {
      const user = userEvent.setup();
      const change = vi.fn();
      render(
        <Calendar
          min="2026-06-05"
          max="2026-07-20"
          unavailable={(each) => each === "2026-06-12"}
          onValueChange={change}
        />,
      );
      expect(screen.getByRole("button", { name: "Previous" })).toHaveProperty("disabled", true);
      await user.click(day(4));
      await user.click(day(12));
      expect(change).not.toHaveBeenCalled();
      expect(day(12).getAttribute("aria-disabled")).toBe("true");
      await user.click(screen.getByRole("button", { name: "Next" }));
      expect(grid().getAttribute("aria-label")).toContain("July 2026");
      expect(screen.getByRole("button", { name: "Next" })).toHaveProperty("disabled", true);
      await user.click(screen.getByRole("button", { name: "Today" }));
      expect(grid().getAttribute("aria-label")).toContain("June 2026");
    });

    it("jumps by month and year", async () => {
      const user = userEvent.setup();
      render(<Calendar />);
      await user.click(screen.getByRole("button", { name: /^June \d+$/ }));
      await user.click(screen.getByRole("button", { name: "2026" }));
      await user.click(screen.getByRole("button", { name: "2027" }));
      await user.click(screen.getByRole("button", { name: "Feb" }));
      expect(grid().getAttribute("aria-label")).toContain("February 2027");
    });

    it("picks a range in two presses, in any order", async () => {
      const user = userEvent.setup();
      const change = vi.fn();
      render(<Calendar mode="range" onValueChange={change} />);
      await user.click(day(18));
      expect(change).toHaveBeenLastCalledWith({ from: "2026-06-18", to: null });
      await user.click(day(9));
      expect(change).toHaveBeenLastCalledWith({ from: "2026-06-09", to: "2026-06-18" });
      expect(change).toHaveBeenCalledTimes(2);
      expect(day(12).closest("[role=gridcell]")!.getAttribute("aria-selected")).toBe("true");
      await expectReadable();
      await user.click(day(9));
      expect(change).toHaveBeenLastCalledWith({ from: "2026-06-09", to: null });
    });

    it("picks a range with the keys, and takes it back with Escape", async () => {
      const user = userEvent.setup();
      const change = vi.fn();
      render(<Calendar mode="range" defaultValue={{ from: "2026-06-02", to: "2026-06-04" }} onValueChange={change} />);
      day(2).focus();
      await user.keyboard("{ArrowDown}{Enter}");
      expect(change).toHaveBeenLastCalledWith({ from: "2026-06-09", to: null });
      await waitFor(() => expect(focused()).toBe("2026-06-10"));
      await user.keyboard("{Escape}");
      expect(change).toHaveBeenLastCalledWith({ from: "2026-06-02", to: "2026-06-04" });
      day(9).focus();
      await user.keyboard("{Enter}{ArrowRight}{Enter}");
      expect(change).toHaveBeenLastCalledWith({ from: "2026-06-09", to: "2026-06-11" });
    });

    it("drags a range, and drags one end of it", async () => {
      const user = userEvent.setup();
      const change = vi.fn();
      render(<Calendar mode="range" onValueChange={change} />);
      await user.pointer([
        { keys: "[MouseLeft>]", target: day(8) },
        { target: day(10) },
        { target: day(12) },
        { keys: "[/MouseLeft]", target: day(12) },
      ]);
      expect(change).toHaveBeenLastCalledWith({ from: "2026-06-08", to: "2026-06-12" });
      await user.pointer([
        { keys: "[MouseLeft>]", target: day(12) },
        { target: day(15) },
        { target: day(17) },
        { keys: "[/MouseLeft]", target: day(17) },
      ]);
      expect(change).toHaveBeenLastCalledWith({ from: "2026-06-08", to: "2026-06-17" });
      expect(change).toHaveBeenCalledTimes(3);
      // Let go outside, it ends on the last day it was over.
      await user.pointer([
        { keys: "[MouseLeft>]", target: day(8) },
        { target: day(6) },
        { keys: "[/MouseLeft]", target: document.body },
      ]);
      expect(change).toHaveBeenLastCalledWith({ from: "2026-06-06", to: "2026-06-17" });
    });

    it("keeps a range to its lengths", async () => {
      const user = userEvent.setup();
      const change = vi.fn();
      render(
        <Calendar
          mode="range"
          minDays={3}
          maxDays={5}
          unbroken
          unavailable={(each) => each === "2026-06-20"}
          onValueChange={change}
        />,
      );
      await user.click(day(8));
      await user.click(day(9));
      expect(change).toHaveBeenLastCalledWith({ from: "2026-06-09", to: null });
      await user.click(day(18));
      await user.click(day(22));
      expect(change).toHaveBeenLastCalledWith({ from: "2026-06-22", to: null });
      await user.click(day(26));
      expect(change).toHaveBeenLastCalledWith({ from: "2026-06-22", to: "2026-06-26" });
    });

    it("reads a date typed into a field", async () => {
      const user = userEvent.setup();
      const change = vi.fn();
      render(<Calendar variant="field" label="Due" onValueChange={change} />);
      const input = screen.getByRole("combobox", { name: "Due" }) as HTMLInputElement;
      await user.click(input);
      expect(input.getAttribute("aria-expanded")).toBe("true");
      await expectReadable();
      await user.keyboard("july 4{Enter}");
      expect(change).toHaveBeenCalledExactlyOnceWith("2026-07-04");
      expect(input.value).toBe("Jul 4, 2026");
      expect(input.getAttribute("aria-expanded")).toBe("false");
      await user.clear(input);
      await user.keyboard("zebra");
      expect(input.getAttribute("aria-invalid")).toBe("true");
      await user.tab();
    });

    it("opens from a field with the keys, and closes after a pick", async () => {
      const user = userEvent.setup();
      const change = vi.fn();
      render(
        <>
          <Calendar variant="field" label="Due" onValueChange={change} />
          <button>After</button>
        </>,
      );
      const input = screen.getByRole("combobox", { name: "Due" });
      await user.tab();
      await user.keyboard("{ArrowDown}");
      await waitFor(() => expect(focused()).toBe("2026-06-24"));
      await user.keyboard("{Escape}");
      expect(document.activeElement).toBe(input);
      expect(input.getAttribute("aria-expanded")).toBe("false");
      await user.keyboard("{ArrowDown}");
      await waitFor(() => expect(focused()).toBe("2026-06-24"));
      await user.keyboard("{PageDown}");
      await waitFor(() => expect(focused()).toBe("2026-07-24"));
      expect(input.getAttribute("aria-expanded")).toBe("true");
      await user.keyboard("{Enter}");
      expect(change).toHaveBeenCalledExactlyOnceWith("2026-07-24");
      await waitFor(() => expect(input.getAttribute("aria-expanded")).toBe("false"));
      expect(document.activeElement).toBe(input);
      await user.click(input);
      await user.click(screen.getByText("After"));
      expect(input.getAttribute("aria-expanded")).toBe("false");
    });

    it("reads a range typed into a field", async () => {
      const user = userEvent.setup();
      const change = vi.fn();
      render(<Calendar variant="field" mode="range" label="Dates" onValueChange={change} />);
      await user.click(screen.getByRole("combobox"));
      await user.keyboard("24 to 30 june{Enter}");
      expect(change).toHaveBeenCalledExactlyOnceWith({ from: "2026-06-24", to: "2026-06-30" });
    });

    it("follows a value from outside", () => {
      const { rerender } = render(<Calendar value="2026-06-24" />);
      rerender(<Calendar value="2027-01-05" />);
      expect(grid().getAttribute("aria-label")).toContain("January 2027");
    });
  });
