import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { CommitGraph } from "@/components/ui/commit-graph";
import { Coverflow } from "@/components/ui/coverflow";
import { EffortSlider } from "@/components/ui/effort-slider";
import { FigureBreakdown } from "@/components/ui/figure-breakdown";
import { PriorityPicker } from "@/components/ui/priority-picker";
import { ScoreBreakdown } from "@/components/ui/score-breakdown";
import { SearchPreview } from "@/components/ui/search-preview";
import { StageChart } from "@/components/ui/stage-chart";
import { StageLine } from "@/components/ui/stage-line";
import { TicketStub } from "@/components/ui/ticket-stub";
import { Turntable } from "@/components/ui/turntable";
import { YearScrubber } from "@/components/ui/year-scrubber";
import { expectReadable } from "./setup";

it("moves the effort by stops, and names each one", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(
    <EffortSlider
      label="Review"
      defaultValue="quick"
      onValueChange={change}
      levels={[
        { value: "quick", label: "Quick", note: "Only what changed" },
        { value: "deep", label: "Deep", note: "The whole project" },
      ]}
    />,
  );
  await expectReadable();
  const slider = screen.getByRole("slider");
  act(() => slider.focus());
  await user.keyboard("{ArrowRight}{ArrowRight}");
  expect(change.mock.calls).toEqual([["deep"]]);
  expect(slider.getAttribute("aria-valuetext")).toBe("Deep");
});

it("picks a priority, and only shows one when it is read-only", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  const { rerender } = render(<PriorityPicker onValueChange={change} />);
  await expectReadable();
  await user.click(screen.getByRole("radio", { name: "High" }));
  expect(change).toHaveBeenLastCalledWith("high");
  rerender(<PriorityPicker readOnly value="urgent" />);
  expect(screen.queryByRole("radio")).toBeNull();
  expect(screen.getByRole("img").getAttribute("aria-label")).toMatch(/Urgent/);
});

it("opens a number to show what it is made of", async () => {
  const user = userEvent.setup();
  render(
    <FigureBreakdown
      figure={{
        label: "Total",
        value: "$12",
        sign: "+",
        parts: [
          { label: "Ticket", value: "$10" },
          { label: "Tax", value: "$2" },
        ],
      }}
    />,
  );
  const button = screen.getByRole("button", { expanded: false });
  await user.click(button);
  expect(button.getAttribute("aria-expanded")).toBe("true");
  expect(within(screen.getByRole("list", { name: "Total is" })).getAllByRole("listitem")).toHaveLength(2);
  await expectReadable();
});

it("adds up a score by what each part counts", async () => {
  render(
    <ScoreBreakdown
      label="Fit"
      parts={[
        { label: "Skills", value: 1, weight: 3 },
        { label: "Place", value: 0, weight: 1 },
      ]}
    />,
  );
  expect(document.body.textContent).toContain("75");
  await expectReadable();
});

it("goes through the stages in order", async () => {
  const user = userEvent.setup();
  render(
    <StageChart
      label="Night"
      stages={["Awake", "Deep"]}
      spans={[
        { stage: "Awake", from: 0, to: 10 },
        { stage: "Deep", from: 10, to: 60 },
      ]}
    />,
  );
  await expectReadable();
  const parts = within(screen.getByRole("list", { name: "Night, in order" })).getAllByRole("button");
  expect(parts.map((part) => part.getAttribute("aria-label")!.split(/[ ,:]/)[0])).toEqual(["Awake", "Deep"]);
  act(() => parts[0].focus());
  await user.keyboard("{ArrowRight}");
  expect(document.activeElement).toBe(parts[1]);
});

it("slides through years", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(
    <YearScrubber
      defaultValue="2024"
      onValueChange={change}
      stops={[{ value: "2023" }, { value: "2024", count: 4 }, { value: "2025", count: 9 }]}
    />,
  );
  await expectReadable();
  act(() => screen.getByRole("slider").focus());
  await user.keyboard("{ArrowRight}");
  expect(change).toHaveBeenLastCalledWith("2025");
  expect(screen.getByRole("slider").getAttribute("aria-valuetext")).toContain("2025");
});

it("lists commits, says which are merges, and picks one", async () => {
  const user = userEvent.setup();
  render(
    <CommitGraph
      commits={[
        { id: "c", title: "Merge times", parents: ["a", "b"], refs: ["main"] },
        { id: "b", title: "New times", parents: ["a"] },
        { id: "a", title: "Start" },
      ]}
    />,
  );
  await expectReadable();
  const rows = within(screen.getByRole("list")).getAllByRole("button");
  expect(rows[0].textContent).toContain("Merge: ");
  await user.click(rows[1]);
  expect(rows[1].getAttribute("aria-current")).toBe("true");
});

it("says what was sent back, and how often", async () => {
  const user = userEvent.setup();
  const press = vi.fn();
  render(
    <StageLine
      onStagePress={press}
      stages={[
        { id: "write", name: "Write", state: "done" },
        { id: "check", name: "Check", state: "current" },
      ]}
      returns={[{ from: "check", to: "write", count: 2, label: "Missing source" }]}
    />,
  );
  await expectReadable();
  expect(screen.getByRole("list", { name: "Sent back" }).textContent).toMatch(/Missing source/);
  await user.click(screen.getByRole("button", { name: /Write/ }));
  expect(press).toHaveBeenLastCalledWith("write");
});

it("turns to the next cover, and leaves only the front one to be reached", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(
    <Coverflow
      onValueChange={change}
      covers={[
        { id: "1", title: "Pier" },
        { id: "2", title: "Dusk" },
      ]}
    />,
  );
  await expectReadable();
  await user.click(screen.getByRole("button", { name: "Next" }));
  expect(change).toHaveBeenLastCalledWith(1);
  expect(screen.queryByRole("button", { name: "Pier" })).toBeNull();
  expect(screen.getByRole("button", { name: "Dusk" })).toBeTruthy();
});

it("plays from where the arm is put", async () => {
  const user = userEvent.setup();
  const seek = vi.fn();
  const play = vi.fn();
  render(<Turntable title="Low water" duration={100} time={20} onSeek={seek} onPlayingChange={play} />);
  await expectReadable();
  act(() => screen.getByRole("slider").focus());
  await user.keyboard("{ArrowRight}");
  expect(seek).toHaveBeenLastCalledWith(25);
  await user.click(screen.getByRole("button", { name: "Play" }));
  expect(play).toHaveBeenLastCalledWith(true);
});

it("has no stub once a ticket is used", async () => {
  const { rerender } = render(<TicketStub title="Night boat" code="KZ 482" />);
  expect(document.body.textContent).toContain("KZ 482");
  await expectReadable();
  rerender(<TicketStub used title="Night boat" code="KZ 482" />);
  expect(document.body.textContent).not.toContain("KZ 482");
  expect(screen.getByRole("status").textContent).toMatch(/used/i);
});

it("cuts a title that is too long, and says so", async () => {
  render(
    <SearchPreview
      url="https://example.com/a"
      title={"A very long title about ferries and piers ".repeat(3)}
      description="Short."
    />,
  );
  expect(document.body.textContent).toContain("…");
  expect(document.body.textContent).toMatch(/too long/i);
  await expectReadable();
});
