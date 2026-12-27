import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DecisionMatrix } from "@/components/ui/decision-matrix";
import { MemoryPanel } from "@/components/ui/memory-panel";
import { ModelPicker } from "@/components/ui/model-picker";
import { layOut } from "@/components/ui/parts/graph-layout";
import { PiiRedaction } from "@/components/ui/pii-redaction";
import { PromptLibrary } from "@/components/ui/prompt-library";
import { RunControls } from "@/components/ui/run-controls";
import { TokenBudget } from "@/components/ui/token-budget";
import { WorkflowGraph } from "@/components/ui/workflow-graph";
import { expectReadable } from "./setup";

it("picks a model with the keyboard, and says all about it", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(
    <ModelPicker
      onValueChange={change}
      models={[
        { label: "Large", context: 400000, speed: 1, cost: 3, abilities: ["Images"] },
        { label: "Off", disabled: true },
        { label: "Mini", context: 32000, speed: 3, cost: 1 },
      ]}
    />,
  );
  const button = screen.getByRole("button", { name: "Model: Large" });
  button.focus();
  await user.keyboard("{ArrowDown}");
  await expectReadable();
  expect(document.activeElement?.getAttribute("aria-label")).toBe(
    "Large. holds 400K tokens, slow, cost 3 of 3. Images",
  );
  await user.keyboard("m{Enter}");
  expect(change).toHaveBeenCalledWith("Mini");
  expect(document.activeElement).toBe(button);
  expect(screen.queryByRole("listbox")).toBeNull();
  await user.keyboard("{Enter}");
  await user.click(screen.getByRole("option", { name: "Off" }));
  await user.keyboard("{Escape}");
  expect(change).toHaveBeenCalledOnce();
});

const prompts = [
  { id: "a", title: "A boat is late", category: "Messages", text: "Write to {{ boat }} twice: {{boat}}." },
  { id: "b", title: "Sum up", category: "Reports", text: "Five lines." },
];

it("shows a prompt before someone takes it", async () => {
  const user = userEvent.setup();
  const insert = vi.fn();
  render(<PromptLibrary prompts={prompts} recent={["b"]} onInsert={insert} />);
  await expectReadable();
  expect(within(screen.getByRole("group", { name: "Used last" })).getAllByRole("button")).toHaveLength(1);
  screen.getByRole("button", { name: "Sum up" }).focus();
  await user.keyboard("{ArrowDown}");
  expect(screen.getByRole("region", { name: "A boat is late" })).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Use this" }));
  expect(insert).toHaveBeenCalledWith(prompts[0].text, prompts[0]);
  await user.type(screen.getByRole("searchbox"), "zzz");
  expect(screen.getByText("No prompt fits")).toBeTruthy();
});

it("holds a run, and stops it only after a second yes", async () => {
  const user = userEvent.setup();
  const [pause, stop] = [vi.fn(), vi.fn()];
  const { rerender } = render(
    <RunControls seconds={84} step={3} steps={8} tokens={18400} onPause={pause} onCancel={stop} />,
  );
  await expectReadable();
  expect(screen.getByRole("status").textContent).toBe("Running");
  expect(screen.getByRole("timer").textContent).toBe("1:24");
  await user.click(screen.getByRole("button", { name: "Pause" }));
  expect(pause).toHaveBeenCalledOnce();
  await user.click(screen.getByRole("button", { name: "Stop" }));
  expect(stop).not.toHaveBeenCalled();
  await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Stop" }));
  expect(stop).toHaveBeenCalledOnce();
  rerender(<RunControls status="failed" onPause={pause} onCancel={stop} />);
  expect(screen.queryByRole("button")).toBeNull();
});

const criteria = [
  { id: "seats", label: "Seats" },
  { id: "price", label: "Price", weight: 2 },
];
const options = [
  { id: "a", label: "Aurora", scores: { seats: 9, price: 3 }, confidence: 0.86 },
  { id: "m", label: "Marta", scores: { seats: 6, price: 7 } },
];

it("starts at the best option, and passes on what was decided", async () => {
  const user = userEvent.setup();
  const decide = vi.fn();
  render(<DecisionMatrix title="Which boat?" criteria={criteria} options={options} onDecide={decide} />);
  await expectReadable();
  expect(screen.getByRole<HTMLElement>("radio", { name: /Marta/ }).getAttribute("aria-checked")).toBe("true");
  expect(screen.getByText("6.7")).toBeTruthy();
  screen.getByRole("radio", { name: /Marta/ }).focus();
  await user.keyboard("{ArrowUp}");
  await user.click(screen.getByRole("button", { name: "Accept Aurora" }));
  expect(decide).toHaveBeenCalledWith("accept", "a");
  expect(screen.getByRole("status").textContent).toBe("Accepted: Aurora");
});

describe("Workflow Graph", () => {
  const nodes = ["a", "b", "c", "d"].map((id) => ({ id, label: id.toUpperCase() }));
  const edges = [
    { from: "a", to: "b", label: "Yes" },
    { from: "a", to: "c" },
    { from: "b", to: "d" },
    { from: "a", to: "d" },
    { from: "d", to: "b" },
  ];

  it("puts each step after what leads to it, with no two in one place", () => {
    const { steps, spots, lines, width, height } = layOut(nodes, edges, {
      wide: 100,
      high: 40,
      along: 50,
      across: 20,
      down: false,
    });
    expect(steps).toEqual([["a"], ["b", "c"], ["d"]]);
    expect(new Set([...spots.values()].map(({ x, y }) => `${x} ${y}`)).size).toBe(4);
    expect(lines.filter(({ back }) => back).map(({ edge }) => `${edge.from}${edge.to}`)).toEqual(["db"]);
    expect(Math.max(...[...spots.values()].map(({ x }) => x + 100))).toBeLessThanOrEqual(width);
    expect(Math.max(...[...spots.values()].map(({ y }) => y + 40))).toBeLessThanOrEqual(height);
  });

  it("follows the lines with the arrow keys, and reads as a list", async () => {
    const user = userEvent.setup();
    const pick = vi.fn();
    render(<WorkflowGraph nodes={nodes} edges={edges} onSelectedChange={pick} />);
    await expectReadable();
    screen.getByRole("button", { name: "A. Leads to B (Yes), C, D" }).focus();
    await user.keyboard("{ArrowRight}{ArrowDown}");
    expect(document.activeElement?.textContent).toBe("C");
    await user.keyboard("{ArrowLeft}{ArrowRight}{ArrowRight}{Enter}");
    expect(pick).toHaveBeenLastCalledWith("d");
    await user.click(screen.getByRole("radio", { name: "List" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(4);
    expect(screen.getByText("Then B, when yes. Or C. Or D")).toBeTruthy();
    await expectReadable();
  });
});

it("changes, switches off and forgets what is remembered", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(
    <MemoryPanel
      onItemsChange={change}
      defaultItems={[
        { id: "1", category: "You", text: "Works at the pier" },
        { id: "2", category: "You", text: "Likes tea" },
      ]}
    />,
  );
  await expectReadable();
  const edit = screen.getByRole("button", { name: "Change: Likes tea" });
  await user.click(edit);
  await user.clear(screen.getByRole("textbox", { name: "What to remember" }));
  await user.type(screen.getByRole("textbox", { name: "What to remember" }), "Likes coffee{Control>}{Enter}{/Control}");
  expect(change.mock.lastCall?.[0][1].text).toBe("Likes coffee");
  await user.click(screen.getByRole("switch", { name: "Use: Likes coffee" }));
  expect(change.mock.lastCall?.[0][1].off).toBe(true);
  await user.click(screen.getByRole("button", { name: "Forget: Likes coffee" }));
  await user.click(screen.getByRole("button", { name: "Forget" }));
  expect(change.mock.lastCall?.[0]).toHaveLength(1);
  await user.type(screen.getByRole("searchbox"), "boat");
  expect(screen.getByText("Nothing fits")).toBeTruthy();
});

it("hides what is private, and gives back the text as it reads", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(
    <PiiRedaction
      text="Sam, 555 0142"
      spans={[
        { id: "2", start: 5, end: 13, kind: "Phone" },
        { id: "1", start: 0, end: 3, kind: "Name" },
        { id: "3", start: 1, end: 2, kind: "Inside" },
        { id: "4", start: 9, end: 99, kind: "Too long" },
      ]}
      onHiddenChange={change}
    />,
  );
  await expectReadable();
  expect(screen.queryByText(/Sam/)).toBeNull();
  await user.click(screen.getByRole("button", { name: "Name, hidden" }));
  expect(change).toHaveBeenLastCalledWith(["2"], "Sam, [Phone]");
  await user.click(screen.getByRole("button", { name: "Hide all" }));
  expect(change).toHaveBeenLastCalledWith(["1", "2"], "[Name], [Phone]");
});

it("adds up tokens and cost, by step and by model", async () => {
  const user = userEvent.setup();
  render(
    <TokenBudget
      uses={[
        { step: "Read", model: "Small", input: 1000000, output: 0 },
        { step: "Write", model: "Small", input: 0, output: 100000, cached: 1000000 },
      ]}
      prices={{ Small: { input: 3, output: 15, cached: 0.3 } }}
    />,
  );
  await expectReadable();
  expect(screen.getByText("about $4.80")).toBeTruthy();
  expect(screen.getAllByRole("row")).toHaveLength(3);
  await user.click(screen.getByRole("radio", { name: "By model" }));
  expect(screen.getAllByRole("row")).toHaveLength(2);
  expect(screen.getByRole("cell", { name: "$4.80" })).toBeTruthy();
});
