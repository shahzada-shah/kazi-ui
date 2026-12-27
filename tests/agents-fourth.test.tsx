import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { AgentPicker } from "@/components/ui/agent-picker";
import { AgentPlan } from "@/components/ui/agent-plan";
import { ArtifactViewer } from "@/components/ui/artifact-viewer";
import { BranchSwitcher } from "@/components/ui/branch-switcher";
import { BrowserAgentView } from "@/components/ui/browser-agent-view";
import { ErrorRetry } from "@/components/ui/error-retry";
import { JobQueue } from "@/components/ui/job-queue";
import { MotionGrid } from "@/components/ui/motion-grid";
import { MultiAgentTimeline } from "@/components/ui/multi-agent-timeline";
import { UsageQuota } from "@/components/ui/usage-quota";
import { VariationsGrid } from "@/components/ui/variations-grid";
import { expectReadable } from "./setup";

it("goes from one version to another, and stops at the ends", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  const { rerender } = render(<BranchSwitcher label="Answer" count={3} onValueChange={change} />);
  await expectReadable();
  const [back, next] = [
    screen.getByRole("button", { name: "The version before" }),
    screen.getByRole("button", { name: "The next version" }),
  ];
  expect(next.getAttribute("aria-disabled")).toBe("true");
  await user.click(next);
  expect(change).not.toHaveBeenCalled();
  await user.click(back);
  expect(change).toHaveBeenLastCalledWith(2);
  await user.keyboard("{ArrowLeft}");
  expect(change).toHaveBeenLastCalledWith(1);
  await user.keyboard("{End}");
  expect(change).toHaveBeenLastCalledWith(3);
  expect(screen.getByRole("status").textContent).toContain("Answer 3 of 3");
  rerender(<BranchSwitcher count={1} />);
  expect(screen.queryByRole("group")).toBeNull();
});

it("finds an agent by what it can do", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(
    <AgentPicker
      onValueChange={change}
      agents={[
        { id: "a", name: "Scout", role: "Finds sources", status: "ready" },
        { id: "b", name: "Clerk", tags: ["Files"], status: "busy" },
        { id: "c", name: "Pilot", status: "offline" },
      ]}
    />,
  );
  await expectReadable();
  await user.click(screen.getByRole("button", { name: "Agent: none" }));
  await expectReadable();
  expect(screen.getByRole("option", { name: /Pilot/ }).getAttribute("aria-disabled")).toBe("true");
  await user.click(screen.getByRole("option", { name: /Pilot/ }));
  expect(change).not.toHaveBeenCalled();
  await user.type(screen.getByRole("combobox"), "files");
  expect(screen.getAllByRole("option")).toHaveLength(1);
  await user.keyboard("{Enter}");
  expect(change).toHaveBeenCalledWith("b");
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Agent: Clerk" }));
});

it("lets people change a plan before they say yes", async () => {
  const user = userEvent.setup();
  const [change, approve] = [vi.fn(), vi.fn(async () => {})];
  render(
    <AgentPlan
      title="Move it"
      onStepsChange={change}
      onApprove={approve}
      defaultSteps={[
        { id: "1", text: "Read" },
        { id: "2", text: "Write" },
      ]}
    />,
  );
  await expectReadable();
  await user.click(screen.getByRole("button", { name: "Read, change" }));
  const field = await waitFor(() => screen.getByRole("textbox", { name: "Step 1" }));
  await waitFor(() => expect(document.activeElement).toBe(field));
  await user.clear(field);
  await user.type(field, "Read all{Enter}");
  expect(change).toHaveBeenLastCalledWith([
    { id: "1", text: "Read all" },
    { id: "2", text: "Write" },
  ]);
  await user.click(screen.getByRole("button", { name: "Write, change" }));
  await user.type(screen.getByRole("textbox", { name: "Step 2" }), " more{Escape}");
  expect(screen.getByRole("button", { name: "Write, change" })).toBeTruthy();
  await user.type(screen.getByRole("textbox", { name: "Add a step" }), "Check{Enter}");
  expect(change.mock.lastCall![0]).toHaveLength(3);
  screen.getByRole("button", { name: "Move Check" }).focus();
  await user.keyboard(" {ArrowUp}{ArrowUp} ");
  expect(change.mock.lastCall![0].map(({ text }: { text: string }) => text)).toEqual(["Check", "Read all", "Write"]);
  await user.click(screen.getByRole("button", { name: "Remove Write" }));
  await user.click(screen.getByRole("button", { name: "Approve" }));
  expect(approve.mock.lastCall as unknown).toHaveLength(1);
  await waitFor(() => expect(screen.getByText("Approved")).toBeTruthy());
  expect(screen.queryByRole("button", { name: /Remove/ })).toBeNull();
  await expectReadable();
});

it("shows what was made and its source, and runs nothing in it", async () => {
  const user = userEvent.setup();
  const { container, rerender } = render(
    <ArtifactViewer
      title="Notes"
      kind="markdown"
      versions={[
        { id: "1", label: "Version 1", source: "# Old" },
        { id: "2", label: "Version 2", source: "# New" },
      ]}
    />,
  );
  await expectReadable();
  expect(screen.getByRole("heading", { name: "New" })).toBeTruthy();
  await user.click(screen.getByRole("button", { name: /Version/ }));
  await user.click(screen.getByRole("menuitemradio", { name: "Version 1" }));
  expect(screen.getByRole("heading", { name: "Old" })).toBeTruthy();
  await user.click(screen.getByRole("radio", { name: "Source" }));
  expect(screen.queryByRole("heading", { name: "Old" })).toBeNull();
  expect(container.querySelector("code")!.textContent).toBe("# Old");
  rerender(<ArtifactViewer key="b" title="Page" kind="html" source="<script>alert(1)</script>" />);
  const frame = container.querySelector("iframe")!;
  expect(frame.getAttribute("sandbox")).toBe("");
  rerender(<ArtifactViewer key="c" title="Sign" kind="svg" source="<svg onload='alert(1)' />" />);
  expect(container.querySelector("img")!.getAttribute("src")).toContain("data:image/svg+xml");
  rerender(<ArtifactViewer key="d" title="Rows" kind="table" source={"Pier,Seats\nWest,42"} />);
  expect(screen.getByRole("columnheader", { name: "Seats" })).toBeTruthy();
  await expectReadable();
});

it("goes through what agents did with the arrow keys", async () => {
  const user = userEvent.setup();
  render(
    <MultiAgentTimeline
      now={100}
      agents={[
        { id: "a", name: "Lead" },
        { id: "b", name: "Scout" },
      ]}
      spans={[
        { id: "1", agent: "a", name: "Plan", start: 0, end: 20 },
        { id: "2", agent: "a", name: "Check", start: 80 },
        { id: "3", agent: "b", name: "Read", start: 20, end: 70, state: "failed" },
      ]}
      handoffs={[{ from: "a", to: "b", at: 20, label: "the plan" }]}
    />,
  );
  await expectReadable();
  expect(screen.getByText("Lead hands the plan to Scout at 20 ms")).toBeTruthy();
  const plan = screen.getByRole("button", { name: "Plan, done, from 0, took 20 ms" });
  await user.tab();
  expect(document.activeElement).toBe(plan);
  await user.keyboard("{ArrowRight}");
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Check, at work, from 80 ms, took 20 ms" }));
  await user.keyboard("{ArrowDown}");
  expect(document.activeElement).toBe(screen.getByRole("button", { name: /^Read, failed/ }));
});

it("hands the page over, and takes it back", async () => {
  const user = userEvent.setup();
  const [pause, take, back] = [vi.fn(), vi.fn(), vi.fn()];
  const { rerender } = render(
    <BrowserAgentView
      url="https://ferries.example/book"
      steps={[{ id: "1", label: "Opened it", picture: "/a.png" }]}
      onPause={pause}
      onTakeControl={take}
    />,
  );
  await expectReadable();
  expect(screen.getByRole("img", { name: "The page after: Opened it" })).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Pause" }));
  await user.click(screen.getByRole("button", { name: "Take control" }));
  expect([pause, take].map((each) => each.mock.calls.length)).toEqual([1, 1]);
  rerender(<BrowserAgentView status="yours" onHandBack={back} onPause={pause} />);
  expect(screen.queryByRole("button", { name: "Pause" })).toBeNull();
  await user.click(screen.getByRole("button", { name: "Hand back" }));
  expect(back).toHaveBeenCalledOnce();
});

it("chooses one result, and keeps the ones people like", async () => {
  const user = userEvent.setup();
  const [change, like, again] = [vi.fn(), vi.fn(), vi.fn()];
  render(
    <VariationsGrid
      onValueChange={change}
      onFavoritesChange={like}
      onRegenerate={again}
      items={[
        { id: "a", content: "Short" },
        { id: "b", content: "Long" },
        { id: "c", busy: true },
      ]}
    />,
  );
  await expectReadable();
  await user.click(screen.getByRole("radio", { name: "A" }));
  await user.keyboard("{ArrowRight}");
  expect(change).toHaveBeenLastCalledWith("b");
  expect(screen.getByRole<HTMLInputElement>("radio", { name: "C" }).disabled).toBe(true);
  await user.click(screen.getByRole("button", { name: "Like A" }));
  expect(like).toHaveBeenLastCalledWith(["a"]);
  await user.click(screen.getByRole("button", { name: "Make B again" }));
  expect(again).toHaveBeenCalledWith("b");
});

it("puts what runs first, and tries again what failed", async () => {
  const user = userEvent.setup();
  const [cancel, retry] = [vi.fn(), vi.fn()];
  render(
    <JobQueue
      onCancel={cancel}
      onRetry={retry}
      jobs={[
        { id: "1", name: "Bills", state: "failed", error: "Full" },
        { id: "2", name: "Film", state: "queued" },
        { id: "3", name: "Table", state: "running", progress: 0.5 },
      ]}
    />,
  );
  await expectReadable();
  expect(screen.getAllByRole("listitem").map((row) => row.querySelector("p")!.textContent)).toEqual([
    "Table50%",
    "Film",
    "Bills",
  ]);
  expect(screen.getByText("1 running, 1 waiting, 1 failed")).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Cancel Film" }));
  await user.click(screen.getByRole("button", { name: "Try again: Bills" }));
  expect([cancel.mock.lastCall, retry.mock.lastCall]).toEqual([["2"], ["1"]]);
});

it("warns when little is left", async () => {
  const { rerender } = render(<UsageQuota label="Messages" used={50} limit={100} />);
  await expectReadable();
  expect(screen.getByRole("meter", { name: "Messages" }).getAttribute("aria-valuetext")).toBe("50 of 100 used");
  expect(screen.getByRole("status").textContent).toBe("50 left");
  rerender(
    <UsageQuota
      label="Messages"
      used={85}
      limit={100}
      resets={Date.now() + 3 * 3600000 + 5000}
      action={{ label: "Get more", href: "#plans" }}
    />,
  );
  expect(screen.getByRole("status").textContent).toBe("Almost used up");
  await waitFor(() => expect(screen.getByText("in 3 hours")).toBeTruthy());
  expect(screen.getByRole("link", { name: "Get more" })).toBeTruthy();
  rerender(<UsageQuota label="Messages" used={120} limit={100} />);
  expect(screen.getByRole("status").textContent).toBe("Used up");
});

it("tries again with what people wrote", async () => {
  const user = userEvent.setup();
  const retry = vi.fn().mockRejectedValueOnce(new Error("no")).mockResolvedValue(undefined);
  render(
    <ErrorRetry title="No answer" defaultInput="Which ferry" details="503" onRetry={retry}>
      Too busy.
    </ErrorRetry>,
  );
  await expectReadable();
  await user.type(screen.getByRole("textbox", { name: "What you wrote" }), "?");
  await user.click(screen.getByRole("button", { name: "Try again" }));
  expect(retry).toHaveBeenLastCalledWith("Which ferry?");
  await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("It did not work this time either."));
  const details = screen.getByRole("button", { name: "Details" });
  await user.click(details);
  expect(details.getAttribute("aria-expanded")).toBe("true");
  expect(screen.getByRole("button", { name: "Copy the details" })).toBeTruthy();
});

it("has a pattern for each state, also without movement", async () => {
  const full = (container: HTMLElement) =>
    [...container.querySelectorAll("[data-state] > span")]
      .map((dot) => (dot.className.includes("opacity-20") ? "." : "#"))
      .join("");
  const seen = (["idle", "thinking", "syncing", "done"] as const).map((state) => {
    const { container, unmount } = render(<MotionGrid state={state} motion="none" />);
    const pattern = full(container);
    unmount();
    return pattern;
  });
  expect(new Set(seen).size).toBe(4);
  render(<MotionGrid shape="wide" state="syncing" />);
  await act(async () => {});
  expect(screen.getByRole("status").textContent).toBe("Bringing up to date");
  expect(document.querySelectorAll("[data-state] > span")).toHaveLength(21);
  await expectReadable();
});
