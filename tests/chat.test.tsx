import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { AgentTaskList } from "@/components/ui/agent-task-list";
import { ApprovalCard } from "@/components/ui/approval-card";
import { Citations } from "@/components/ui/citations";
import { ContextMeter } from "@/components/ui/context-meter";
import { Conversation } from "@/components/ui/conversation";
import { GenerationPlaceholder } from "@/components/ui/generation-placeholder";
import { MessageScroller } from "@/components/ui/message-scroller";
import { PromptComposer } from "@/components/ui/prompt-composer";
import { ReasoningTrace } from "@/components/ui/reasoning-trace";
import { SearchTrail } from "@/components/ui/search-trail";
import { StreamingText } from "@/components/ui/streaming-text";
import { ToolCall } from "@/components/ui/tool-call";
import { expectReadable } from "./setup";

it("sends with Enter, and stops an answer", async () => {
  const user = userEvent.setup();
  const send = vi.fn();
  const stop = vi.fn();
  const { rerender } = render(<PromptComposer onSend={send} />);
  const field = screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Message" });
  await user.type(field, "   {Enter}");
  expect(send).not.toHaveBeenCalled();
  await user.clear(field);
  await user.type(field, "One{Shift>}{Enter}{/Shift}two{Enter}");
  expect(send).toHaveBeenCalledWith("One\ntwo");
  expect(field.value).toBe("");
  expect(document.activeElement).toBe(field);
  await expectReadable();
  rerender(<PromptComposer running onSend={send} onStop={stop} />);
  await user.type(field, "Later{Enter}");
  expect(send).toHaveBeenCalledTimes(1);
  expect(field.value).toBe("Later");
  await user.click(screen.getByRole("button", { name: "Stop" }));
  expect(stop).toHaveBeenCalled();
});

it("adds words without touching the ones before", async () => {
  const { container, rerender } = render(<StreamingText streaming />);
  expect(screen.getByText("Writing")).toBeTruthy();
  expect(container.firstElementChild!.getAttribute("aria-busy")).toBe("true");
  rerender(<StreamingText streaming text="The bay is" />);
  const first = container.querySelector("p span");
  rerender(<StreamingText streaming text="The bay is quiet" />);
  expect(container.querySelector("p span")).toBe(first);
  expect(container.textContent).toBe("The bay is quiet");
  rerender(<StreamingText text={"The bay is quiet.\n\nGood night."} />);
  expect(container.querySelectorAll("p")).toHaveLength(2);
  expect(container.querySelector("p span")).toBeNull();
  expect(container.firstElementChild!.getAttribute("aria-busy")).toBe("false");
  await expectReadable();
});

it("opens the steps, and marks the current one", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(
    <ReasoningTrace
      status="Looking"
      onOpenChange={change}
      steps={[
        { id: "1", label: "Read" },
        { id: "2", label: "Compare", state: "current" },
        { id: "3", label: "Ask", state: "failed" },
      ]}
    />,
  );
  const button = screen.getByRole("button", { name: "Looking" });
  expect(button.getAttribute("aria-expanded")).toBe("false");
  await user.click(button);
  expect(change).toHaveBeenCalledWith(true);
  expect(screen.getByText("Compare").closest("li")!.getAttribute("aria-current")).toBe("step");
  expect(screen.getByText("Failed")).toBeTruthy();
  await expectReadable();
});

it("shows what went into a tool and came out", async () => {
  const user = userEvent.setup();
  const { rerender } = render(<ToolCall name="find" input={{ day: "friday" }} output="09:20" />);
  await user.click(screen.getByRole("button", { name: /find/ }));
  expect(screen.getByRole("region", { name: "Input of find" }).textContent).toBe('{\n  "day": "friday"\n}');
  await expectReadable();
  rerender(<ToolCall name="find" status="running" />);
  expect(screen.queryByRole("button")).toBeNull();
  expect(screen.getByRole("status").textContent).toBe("Running");
});

it("leads from a number to its source, and leaves out the ones without", async () => {
  const user = userEvent.setup();
  const { container } = render(
    <Citations sources={[{ title: "Timetable", href: "https://example.com" }]}>
      <p>
        It is <b>fast</b> [1, 4]. Not known [2].
      </p>
    </Citations>,
  );
  expect(container.querySelector("p")!.textContent).toBe("It is fast1. Not known.");
  await user.click(screen.getByRole("link", { name: "Source 1: Timetable" }));
  expect(document.activeElement).toBe(screen.getByRole("listitem"));
  await expectReadable();
});

it("asks once, and says what was answered", async () => {
  const user = userEvent.setup();
  const answer = vi.fn();
  render(<ApprovalCard title="Cancel it?" command="cancel 1" onAnswer={answer} />);
  await expectReadable();
  await user.click(within(screen.getByRole("group", { name: "Cancel it?" })).getByRole("button", { name: "Deny" }));
  expect(answer).toHaveBeenCalledWith("deny");
  expect(screen.queryByRole("button")).toBeNull();
  expect(screen.getByRole("status").textContent).toBe("Denied");
});

it("counts the tasks that are done", async () => {
  render(
    <AgentTaskList
      title="Trip"
      tasks={[
        { id: "1", label: "Find", state: "done" },
        { id: "2", label: "Hold", state: "current" },
        { id: "3", label: "Send" },
      ]}
    />,
  );
  expect(screen.getByRole("status").textContent).toBe("1 of 3");
  expect(screen.getAllByRole("listitem").map((row) => row.textContent)).toEqual(["DoneFind", "NowHold", "WaitingSend"]);
  await expectReadable();
});

it("says how full it is", async () => {
  const { rerender } = render(<ContextMeter used={86_400} total={200_000} />);
  expect(screen.getByRole("meter").getAttribute("aria-valuetext")).toBe("86.4K of 200K");
  rerender(<ContextMeter shape="ring" used={300_000} total={200_000} />);
  expect(screen.getByRole("meter").getAttribute("aria-valuetext")).toBe("300K of 200K, Almost full");
  expect(screen.getByText("Almost full")).toBeTruthy();
  await expectReadable();
});

it("follows the newest, until someone scrolls up", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(
    <MessageScroller motion="none" onFollowChange={change}>
      Hello
    </MessageScroller>,
  );
  const log = screen.getByRole("log", { name: "Messages" });
  const button = screen.getByText("Jump to latest").closest("button")!;
  expect(button.closest("[inert]")).toBeTruthy();
  Object.defineProperties(log, { scrollHeight: { value: 1000 }, clientHeight: { value: 200 } });
  log.scrollTop = 800;
  fireEvent.scroll(log);
  log.scrollTop = 500;
  fireEvent.scroll(log);
  expect(change).toHaveBeenLastCalledWith(false);
  expect(button.closest("[inert]")).toBeNull();
  await expectReadable();
  await user.click(button);
  expect(change).toHaveBeenLastCalledWith(true);
  expect(document.activeElement).toBe(log);
});

it("puts messages of one person together", async () => {
  render(
    <Conversation
      me="Maya"
      messages={[
        { id: "1", from: "Leo", text: "Hi", time: "09:10" },
        { id: "2", from: "Leo", text: "There?", time: "09:11" },
        { id: "3", from: "Maya", text: "Yes", time: "09:12" },
      ]}
    />,
  );
  const rows = screen.getAllByRole("listitem").map((row) => row.textContent);
  expect(rows).toEqual(["LeoHi", "Leo: There?09:11", "MayaYes09:12"]);
  await expectReadable();
});

it("links every source it read", async () => {
  render(
    <SearchTrail
      searches={[
        { id: "1", query: "ferry", sources: [{ title: "Times", href: "https://www.example.com/a" }] },
        { id: "2", query: "seats", running: true },
      ]}
    />,
  );
  expect(screen.getByRole("link").textContent).toBe("Timesexample.com (opens a new tab)");
  expect(screen.getByRole("status").textContent).toBe("Searching: seats");
  await expectReadable();
});

it("keeps the place of what is made, and gives it up", async () => {
  const { container, rerender } = render(<GenerationPlaceholder label="Drawing" progress={0.42} />);
  expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("42");
  expect((container.firstElementChild as HTMLElement).style.aspectRatio).toBe("4 / 3");
  await expectReadable();
  await act(async () =>
    rerender(
      <GenerationPlaceholder ready>
        <img src="/a.jpg" alt="A boat" />
      </GenerationPlaceholder>,
    ),
  );
  expect(screen.getByRole("img", { name: "A boat" })).toBeTruthy();
  expect(container.firstElementChild!.getAttribute("aria-busy")).toBe("false");
});
