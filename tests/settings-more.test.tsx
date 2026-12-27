import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { AnswerComparison } from "@/components/ui/answer-comparison";
import { AutonomyControl } from "@/components/ui/autonomy-control";
import { Checkpoints } from "@/components/ui/checkpoints";
import { CodeReview } from "@/components/ui/code-review";
import { ConnectionPicker } from "@/components/ui/connection-picker";
import { DocumentFields } from "@/components/ui/document-fields";
import { DraftReview } from "@/components/ui/draft-review";
import { EvaluationResults } from "@/components/ui/evaluation-results";
import { GoalTracker } from "@/components/ui/goal-tracker";
import { HandoffCard } from "@/components/ui/handoff-card";
import { KnowledgeSources } from "@/components/ui/knowledge-sources";
import { PeopleDirectory } from "@/components/ui/people-directory";
import { PivotTable } from "@/components/ui/pivot-table";
import { ScheduledRuns } from "@/components/ui/scheduled-runs";
import { ToolConnections } from "@/components/ui/tool-connections";
import { reached } from "@/components/ui/parts/goals-base";
import { pivot } from "@/components/ui/parts/pivot";
import { place } from "@/components/ui/parts/pivot-base";
import { inWords } from "@/components/ui/parts/timed-base";
import { expectReadable } from "./setup";

const sold = [
  { pier: "North", boat: "Aurora", month: "May", seats: 4 },
  { pier: "North", boat: "Gull", month: "May", seats: 2 },
  { pier: "West", boat: "Gull", month: "June", seats: 9 },
];

it("adds up rows, columns and totals", () => {
  const { lines, leaves, total } = pivot(
    sold,
    { rows: ["pier", "boat"], columns: ["month"], values: [{ field: "seats", by: "average" }], filters: {} },
    () => ["May", "June"],
  );
  expect(leaves).toEqual([["May"], ["June"]]);
  expect(lines.map(({ label, cells }) => [label, ...cells])).toEqual([
    ["North", 3, null, 3],
    ["Aurora", 4, null, 4],
    ["Gull", 2, null, 2],
    ["West", null, 9, 9],
    ["Gull", null, 9, 9],
  ]);
  expect(total).toEqual([3, 9, 5]);
  expect(
    pivot(sold, { rows: ["pier"], columns: [], values: [{ field: "seats", by: "count" }], filters: { boat: ["Gull"] } })
      .total,
  ).toEqual([2]);
});

it("puts a field in one place only", () => {
  const start = { rows: ["pier", "boat"], columns: [], values: [], filters: {} };
  expect(place(start, { id: "boat", label: "Boat" }, "rows", "pier").rows).toEqual(["boat", "pier"]);
  const next = place(start, { id: "boat", label: "Boat" }, "values");
  expect([next.rows, next.values]).toEqual([["pier"], [{ field: "boat", by: "count" }]]);
});

it("moves a field with the menu", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(
    <PivotTable
      title="Seats"
      data={sold}
      fields={[
        { id: "pier", label: "Pier" },
        { id: "month", label: "Month" },
        { id: "seats", label: "Seats", kind: "number" },
      ]}
      defaultLayout={{ rows: ["pier"], values: [{ field: "seats", by: "sum" }] }}
      onLayoutChange={change}
    />,
  );
  await expectReadable();
  const row = screen.getByRole("row", { name: /^North/ });
  expect(within(row).getByRole("cell").textContent).toBe("6");
  await user.click(screen.getByRole("button", { name: "Move Month" }));
  await user.keyboard("{ArrowDown}");
  await user.click(screen.getByRole("menuitem", { name: "Move to columns" }));
  expect(change.mock.calls[0][0].columns).toEqual(["month"]);
  expect(screen.getByRole("columnheader", { name: "May" })).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Move Seats" }));
  await user.click(screen.getByRole("menuitem", { name: "Show the largest" }));
  expect(change.mock.calls[1][0].values).toEqual([{ field: "seats", by: "max" }]);
});

it("takes a comment on a line, and marks a file as seen", async () => {
  const user = userEvent.setup();
  const comment = vi.fn();
  const seen = vi.fn();
  render(
    <CodeReview
      files={[
        { name: "src/a.ts", before: "one\ntwo", after: "one\nthree" },
        { name: "b.ts", before: "x", after: "y" },
      ]}
      threads={[{ id: "t", file: "b.ts", line: 1, comments: [{ id: "c", author: "Sam", text: "Why?" }] }]}
      onComment={comment}
      onViewedChange={seen}
    />,
  );
  await expectReadable();
  await user.click(screen.getByRole("checkbox", { name: "Seen src/a.ts" }));
  expect(seen).toHaveBeenCalledWith(["src/a.ts"]);
  const old = screen.getByRole("button", { name: "Comment on the old line 2" });
  act(() => old.focus());
  await user.keyboard("{ArrowDown}");
  expect(document.activeElement?.getAttribute("aria-label")).toBe("Comment on line 2");
  await user.keyboard("{Enter}");
  const field = screen.getByRole("textbox");
  await user.type(field, "Good");
  await user.click(screen.getByRole("button", { name: "Send" }));
  await waitFor(() => expect(comment).toHaveBeenCalledWith("Good", { file: "src/a.ts", line: 2, old: false }));
  expect(await screen.findByText("Good")).toBeTruthy();
  await user.click(screen.getByRole("button", { name: /b\.ts/ }));
  expect(screen.getByText("Why?")).toBeTruthy();
});

it("counts up as well as down", async () => {
  expect(reached({ id: "", label: "", value: 4, target: 2, start: 10 })).toBe(0.75);
  expect(reached({ id: "", label: "", value: 12, target: 10 })).toBe(1);
  const user = userEvent.setup();
  render(
    <GoalTracker
      objectives={[
        {
          id: "1",
          title: "On time",
          owner: "Ines",
          results: [{ id: "a", label: "Boats on time", value: 90, target: 100, start: 80, unit: "%" }],
        },
      ]}
    />,
  );
  await expectReadable();
  expect(screen.getByRole("progressbar", { name: "Boats on time" }).getAttribute("aria-valuenow")).toBe("0.5");
  await user.click(screen.getByRole("button", { name: /On time/ }));
  expect(screen.getByRole("button", { name: /On time/ }).getAttribute("aria-expanded")).toBe("false");
});

it("finds people whatever their accents", async () => {
  const user = userEvent.setup();
  render(
    <PeopleDirectory
      people={[
        { id: "1", name: "Inês Duarte", role: "Lead", team: "Harbor" },
        { id: "2", name: "Sam Okafor", role: "Tickets", team: "Sales" },
      ]}
    />,
  );
  await expectReadable();
  await user.type(screen.getByRole("searchbox"), "ines lead");
  expect(screen.getAllByRole("listitem")).toHaveLength(1);
  await user.clear(screen.getByRole("searchbox"));
  await user.click(screen.getByRole("radio", { name: "Table" }));
  expect(screen.getByRole("rowheader", { name: "Sam Okafor" })).toBeTruthy();
  await expectReadable();
});

it("adds a page only with an address, and asks before it removes one", async () => {
  const user = userEvent.setup();
  const add = vi.fn();
  const remove = vi.fn();
  render(
    <KnowledgeSources
      sources={[{ id: "1", name: "map.pdf", state: "failed", detail: "It is locked" }]}
      onAdd={add}
      onRemove={remove}
    />,
  );
  await expectReadable();
  await user.click(screen.getAllByRole("button", { name: "Add" })[0]);
  const field = screen.getByRole("textbox", { name: "A page" });
  await user.type(field, "hello{Enter}");
  expect(add).not.toHaveBeenCalled();
  await user.clear(field);
  await user.type(field, "example.com/map{Enter}");
  expect(add).toHaveBeenCalledWith("https://example.com/map");
  await user.click(screen.getByRole("button", { name: "Remove map.pdf" }));
  await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Remove" }));
  expect(remove).toHaveBeenCalledWith("1");
});

it("puts what got worse first, and shows one kind", async () => {
  const user = userEvent.setup();
  render(
    <EvaluationResults
      cases={[
        { id: "1", name: "Hello", passed: true, passedBefore: true },
        { id: "2", name: "Refund", passed: false, passedBefore: true },
        { id: "3", name: "Gate", passed: true, passedBefore: false },
      ]}
    />,
  );
  await expectReadable();
  expect(screen.getAllByRole("listitem")[0].textContent).toContain("Refund");
  await user.click(screen.getByRole("button", { name: /Got better/ }));
  expect(screen.getAllByRole("listitem").map((each) => each.textContent)).toEqual([expect.stringContaining("Gate")]);
});

it("says who wrote an answer after the vote", async () => {
  const user = userEvent.setup();
  const vote = vi.fn();
  render(
    <AnswerComparison
      question="Which?"
      answers={[
        { id: "a", text: "Yes", from: "One" },
        { id: "b", text: "No", from: "Two" },
      ]}
      onVoteChange={vote}
    />,
  );
  await expectReadable();
  expect(screen.queryByText("One")).toBeNull();
  await user.click(screen.getByRole("button", { name: "Answer B is better" }));
  expect(vote).toHaveBeenCalledWith("b");
  expect(screen.getByText("One")).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Answer B is better" }));
  expect(vote).toHaveBeenLastCalledWith(null);
});

it("says a schedule in words", () => {
  expect(inWords({ every: "hour" })).toBe("Every hour");
  expect(inWords({ every: "week", on: 5, at: "16:00" })).toBe("Every Friday at 4:00 PM");
  expect(inWords({ every: "month", on: 22, at: "00:05" })).toBe("On the 22nd of every month at 12:05 AM");
});

it("changes, starts, pauses and deletes a run", async () => {
  const user = userEvent.setup();
  const [plan, start, pause, remove] = [vi.fn(), vi.fn(), vi.fn(), vi.fn()];
  render(
    <ScheduledRuns
      runs={[{ id: "1", name: "Numbers", schedule: { every: "day", at: "08:30" } }]}
      onScheduleChange={plan}
      onRunNow={start}
      onPausedChange={pause}
      onDelete={remove}
    />,
  );
  await expectReadable();
  const pick = async (name: string) => {
    await user.click(screen.getByRole("button", { name: "What to do with Numbers" }));
    await user.click(screen.getByRole("menuitem", { name }));
  };
  await pick("Run now");
  expect(start).toHaveBeenCalledWith("1");
  await pick("Pause");
  expect(pause).toHaveBeenCalledWith("1", true);
  await pick("Change the time");
  await expectReadable();
  await user.click(screen.getByRole("button", { name: /How often/ }));
  await user.click(await screen.findByText("Every week"));
  await user.click(screen.getByRole("button", { name: "Save" }));
  expect(plan.mock.calls[0]).toEqual(["1", { every: "week", at: "08:30", on: undefined }]);
  await pick("Delete");
  expect(remove).not.toHaveBeenCalled();
  await expectReadable();
  await user.click(
    within(screen.getByRole("group", { name: "Delete Numbers?" })).getByRole("button", { name: "Delete" }),
  );
  expect(remove).toHaveBeenCalledWith("1");
});

it("switches a server and a tool", async () => {
  const user = userEvent.setup();
  const off = vi.fn();
  const again = vi.fn();
  render(
    <ToolConnections
      defaultOpen={["a", "b"]}
      servers={[
        { id: "a", name: "Maps", tools: [{ name: "find" }, { name: "draw" }] },
        { id: "b", name: "Files", status: "failed", reason: "It stopped." },
      ]}
      onOffChange={off}
      onReconnect={again}
    />,
  );
  await expectReadable();
  await user.click(screen.getByRole("switch", { name: "Use find" }));
  expect(off).toHaveBeenLastCalledWith(["a/find"]);
  expect(screen.getByText("1 of 2 tools")).toBeTruthy();
  await user.click(screen.getByRole("switch", { name: "Use Maps" }));
  expect(screen.getByRole<HTMLInputElement>("switch", { name: "Use draw" }).disabled).toBe(true);
  await user.click(screen.getByRole("button", { name: "Try again" }));
  expect(again).toHaveBeenCalledWith("b");
});

it("marks the place of a field, and keeps a correction", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(
    <DocumentFields
      page={<div>Total 12</div>}
      fields={[
        { id: "from", label: "From", value: "Pier" },
        { id: "total", label: "Total", value: "13", confidence: 0.4, box: { x: 1, y: 2, width: 30, height: 10 } },
      ]}
      onValuesChange={change}
    />,
  );
  await expectReadable();
  expect(screen.getByText("1 to look at")).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Go to Total" }));
  const field = screen.getByRole("textbox", { name: "Total" });
  expect(document.activeElement).toBe(field);
  await user.clear(field);
  await user.type(field, "12");
  expect(change).toHaveBeenLastCalledWith({ from: "Pier", total: "12" });
  expect(screen.getByText("Nothing left to look at")).toBeTruthy();
});

it("changes a draft, and hands it back when it is approved", async () => {
  const user = userEvent.setup();
  const approve = vi.fn();
  render(<DraftReview draft={{ to: ["ines@example.com"], subject: "Boat", body: "Hello" }} onApprove={approve} />);
  await expectReadable();
  await user.click(screen.getByRole("button", { name: "Edit" }));
  await user.type(screen.getByRole("textbox", { name: "Message" }), " Ines");
  await user.click(screen.getByRole("button", { name: "Done" }));
  await user.click(screen.getByRole("button", { name: "Approve" }));
  expect(approve).toHaveBeenCalledWith({ to: ["ines@example.com"], subject: "Boat", body: "Hello Ines" });
  expect(screen.queryByRole("button", { name: "Edit" })).toBeNull();
});

it("accepts, and stays open when that fails", async () => {
  const user = userEvent.setup();
  const accept = vi.fn().mockRejectedValueOnce(new Error("no")).mockResolvedValue(undefined);
  render(
    <HandoffCard
      from={{ name: "Assistant" }}
      to={{ name: "Mara" }}
      summary="A lost bag"
      facts={[{ label: "Ticket", value: "204" }]}
      onAccept={accept}
    />,
  );
  await expectReadable();
  await user.click(screen.getByRole("button", { name: "Accept" }));
  expect(await screen.findByText(/did not work/)).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Accept" }));
  await waitFor(() => expect(screen.queryByRole("button", { name: "Accept" })).toBeNull());
});

it("goes back to a point after a question", async () => {
  const user = userEvent.setup();
  const back = vi.fn();
  render(
    <Checkpoints
      points={[
        { id: "b", label: "New gate" },
        { id: "a", label: "Start" },
      ]}
      onRestore={back}
    />,
  );
  await expectReadable();
  await user.click(screen.getByRole("button", { name: "Restore Start" }));
  await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Go back" }));
  expect(back).toHaveBeenCalledWith("a");
  await waitFor(() => expect(screen.getByRole("button", { name: "Restore New gate" })).toBeTruthy());
});

it("chooses how much an agent does alone", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(<AutonomyControl onValueChange={change} />);
  await expectReadable();
  expect(screen.getAllByRole("radio")).toHaveLength(3);
  await user.click(screen.getByRole("radio", { name: /Act within limits/ }));
  expect(change).toHaveBeenCalledWith("limits");
});

it("connects by touch, says when it fails, and asks before it disconnects", async () => {
  const user = userEvent.setup({ pointerEventsCheck: 0 });
  const connect = vi.fn().mockRejectedValueOnce(new Error("no")).mockResolvedValue(undefined);
  const leave = vi.fn();
  render(
    <ConnectionPicker
      services={[
        { id: "mail", name: "Mail", description: "Reads tickets." },
        { id: "maps", name: "Maps" },
      ]}
      onConnect={connect}
      onDisconnect={leave}
    />,
  );
  await expectReadable();
  const button = () => screen.getByRole("button", { name: "Connect Mail" });
  await user.pointer({ keys: "[TouchA]", target: button() });
  expect(await screen.findByRole("alert")).toBeTruthy();
  await user.click(button());
  await user.click(await screen.findByRole("button", { name: "Disconnect Mail" }));
  await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Disconnect" }));
  expect(leave).toHaveBeenCalledWith("mail");
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "zzz" } });
  expect(screen.getByText(/Nothing is called/)).toBeTruthy();
});
