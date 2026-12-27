import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { Chart } from "@/components/ui/chart";
import { expectReadable } from "./setup";

const props = {
  title: "Tickets",
  labels: ["Jan", "Feb", "Mar"],
  series: [
    { name: "Online", values: [10, null, 30] },
    { name: "Pier", values: [5, 6, 7] },
  ],
  format: (value: number) => `${value} t`,
};
const said = () => document.querySelector("[aria-live]")?.textContent;

it("reads its dots with the arrow keys, over a gap and to the other line", async () => {
  const user = userEvent.setup();
  render(<Chart {...props} dots />);
  await expectReadable();
  await user.tab();
  await user.keyboard("{Home}");
  expect(said()).toBe("Jan: Online 10 t");
  await user.keyboard("{ArrowRight}");
  expect(said()).toBe("Mar: Online 30 t");
  await user.keyboard("{ArrowDown}{ArrowLeft}");
  expect(said()).toBe("Feb: Pier 6 t");
  // There is no number above it, so it stays.
  await user.keyboard("{ArrowUp}");
  expect(said()).toBe("Feb: Pier 6 t");
  expect(document.querySelectorAll("[data-active]")).toHaveLength(1);
  await user.keyboard("{Escape}");
  expect(said()).toBe("");
  expect(document.querySelectorAll("[data-active]")).toHaveLength(0);
});

it.each(["mouse", "touch"])("reads the closest dot, by %s", (pointerType) => {
  render(<Chart {...props} dots variant="area" />);
  const plot = document.querySelector("[data-plot]")!;
  vi.spyOn(plot, "getBoundingClientRect").mockReturnValue({
    left: 0,
    right: 200,
    width: 200,
    top: 0,
    bottom: 100,
    height: 100,
  } as DOMRect);
  const chart = screen.getByRole("group", { name: /Tickets/ });
  fireEvent.pointerDown(chart, { pointerType, clientX: 198, clientY: 5 });
  expect(said()).toBe("Mar: Online 30 t");
  fireEvent.pointerDown(chart, { pointerType, clientX: 100, clientY: 60 });
  expect(said()).toBe("Feb: Pier 6 t");
  fireEvent.pointerLeave(chart);
  expect(said()).toBe("");
});

it("cannot be reached without dots, or as columns", () => {
  const { rerender } = render(<Chart {...props} />);
  expect(screen.queryByRole("group")).toBeNull();
  rerender(<Chart {...props} dots variant="column" />);
  expect(screen.queryByRole("group")).toBeNull();
});

it.each(["grid", "dots"] as const)("draws a field of its own behind it, as %s", (backdrop) => {
  render(
    <>
      <Chart {...props} backdrop={backdrop} />
      <Chart {...props} title="More" backdrop={backdrop} variant="column" />
    </>,
  );
  const ids = [...document.querySelectorAll(`[data-field=${backdrop}] pattern`)].map(({ id }) => id);
  expect(ids).toHaveLength(2);
  expect(new Set(ids).size).toBe(2);
});
