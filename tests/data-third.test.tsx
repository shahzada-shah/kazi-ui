import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { ActiveSessions } from "@/components/ui/active-sessions";
import { ActivityRings } from "@/components/ui/activity-rings";
import { AutosaveStatus } from "@/components/ui/autosave-status";
import { BarList } from "@/components/ui/bar-list";
import { CodeDiff } from "@/components/ui/code-diff";
import { ExpandableText } from "@/components/ui/expandable-text";
import { IconPicker } from "@/components/ui/icon-picker";
import { BellIcon, HomeIcon, StarIcon } from "@/components/ui/icons/icons";
import { JsonViewer } from "@/components/ui/json-viewer";
import { LinkPreview } from "@/components/ui/link-preview";
import { LogsExplorer } from "@/components/ui/logs-explorer";
import { Markdown } from "@/components/ui/markdown";
import { OnboardingChecklist } from "@/components/ui/onboarding-checklist";
import { PlanMatrix } from "@/components/ui/plan-matrix";
import { Terminal } from "@/components/ui/terminal";
import { Timer } from "@/components/ui/timer";
import { Timestamp } from "@/components/ui/timestamp";
import { VoiceRecorder } from "@/components/ui/voice-recorder";
import { expectReadable } from "./setup";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("draws Markdown as real headings, lists, tables and links", async () => {
  render(
    <Markdown startLevel={3}>
      {
        "# Harbor\n\nOpen **all** year, see [hours](https://example.com/hours).\n\n- [x] Ticket\n- [ ] Coat\n\n| Pier | Boats |\n| --- | ---: |\n| North | 12 |\n\n```ts\nconst a = 1;\n```"
      }
    </Markdown>,
  );
  await expectReadable();
  expect(screen.getByRole("heading", { level: 3, name: "Harbor" })).toBeTruthy();
  expect(screen.getByText("all").tagName).toBe("STRONG");
  expect(screen.getByRole("link", { name: /hours/ }).getAttribute("href")).toBe("https://example.com/hours");
  expect(screen.getAllByRole("img").map((each) => each.getAttribute("aria-label"))).toEqual(["Done", "Not done"]);
  expect(screen.getByRole("cell", { name: "12" })).toBeTruthy();
  expect(screen.getByRole("button", { name: /Copy/ })).toBeTruthy();
});

it("runs nothing that stands in Markdown", () => {
  const { container } = render(
    <Markdown>
      {
        "<img src=x onerror=alert(1)> <script>alert(2)</script>\n\n[a](javascript:alert(1)) [b](data:text/html,x) ![c](https://example.com/c.png) [d](JaVaScRiPt:alert(1)) <javascript:alert(1)>"
      }
    </Markdown>,
  );
  expect(container.querySelector("script, img, iframe, a")).toBeNull();
  expect(container.textContent).toContain("<script>alert(2)</script>");
  expect(container.textContent).not.toContain("a)");
});

it("says what was added and removed, and folds the rest", async () => {
  const user = userEvent.setup();
  const long = Array.from({ length: 20 }, (_, index) => `line ${index}`);
  render(<CodeDiff file="a.txt" before={long.join("\n")} after={[...long.slice(0, 19), "new"].join("\n")} />);
  await expectReadable();
  expect(screen.getByText("Added:", { exact: false })).toBeTruthy();
  expect(screen.getByText("Removed:", { exact: false })).toBeTruthy();
  expect(screen.queryByText("line 2")).toBeNull();
  await user.click(screen.getByRole("button", { name: /did not change/ }));
  expect(screen.getByText("line 2")).toBeTruthy();
});

it("opens JSON with the keyboard, and copies the path", async () => {
  const user = userEvent.setup();
  render(<JsonViewer depth={1} data={{ boats: [{ name: "Aurora" }], open: true }} />);
  await expectReadable();
  const tree = screen.getByRole("tree");
  const shown = () =>
    within(tree)
      .getAllByRole("treeitem")
      .filter((each) => !each.closest("[inert]")).length;
  expect(shown()).toBe(3);
  await user.tab();
  await user.keyboard("{ArrowDown}{ArrowRight}{ArrowDown}{ArrowRight}{ArrowDown}");
  expect(shown()).toBe(5);
  await user.keyboard("{Enter}");
  await user.click(screen.getByRole("button", { name: /path/i }));
  expect(await navigator.clipboard.readText()).toBe("boats[0].name");
});

it("shows data that leads back to itself", () => {
  const loop: Record<string, unknown> = { name: "a" };
  loop.self = loop;
  render(<JsonViewer depth={9} data={loop} />);
  expect(screen.getByRole("tree").textContent).toContain("…");
});

it("writes a command the way each package manager does, and copies only that", async () => {
  const user = userEvent.setup();
  render(<Terminal managers entries={[{ command: "npm install -D kazi-ui", output: "added 1 package" }]} />);
  await expectReadable();
  await user.click(screen.getByRole("tab", { name: "npm" }));
  await user.keyboard("{ArrowRight}");
  expect(document.activeElement?.textContent).toBe("pnpm");
  expect(screen.getByRole("tabpanel").textContent).toContain("pnpm add -D kazi-ui");
  await user.click(screen.getByRole("button", { name: "Copy the command" }));
  expect(await navigator.clipboard.readText()).toBe("pnpm add -D kazi-ui");
});

it("says how long ago, and exactly when", async () => {
  const { container, rerender } = render(<Timestamp value={Date.now() - 3 * 3600000} />);
  await expectReadable();
  expect(container.querySelector("time")?.textContent).toBe("3 hours ago");
  rerender(<Timestamp value="2027-05-04T09:40:00Z" format="absolute" timeZone="Africa/Nairobi" />);
  expect(container.querySelector("time")?.textContent).toBe("May 4, 2027, 12:40 PM");
  expect(container.querySelector("time")?.dateTime).toBe("2027-05-04T09:40:00.000Z");
  rerender(<Timestamp value="not a date" />);
  expect(container.textContent).toBe("–");
});

it("counts, pauses, goes on and starts over", () => {
  vi.useFakeTimers({ toFake: ["setInterval", "clearInterval", "performance"] });
  const pause = vi.fn();
  render(<Timer label="Crossing" onPause={pause} />);
  fireEvent.click(screen.getByRole("button", { name: "Start" }));
  act(() => void vi.advanceTimersByTime(65000));
  expect(screen.getByRole("timer").textContent).toBe("1:05");
  fireEvent.click(screen.getByRole("button", { name: "Pause" }));
  expect(pause.mock.calls[0][0]).toBeCloseTo(65000, -2);
  expect(screen.getByRole("status").textContent).toBe("Paused at 1 minute 5 seconds");
  act(() => void vi.advanceTimersByTime(9000));
  fireEvent.click(screen.getByRole("button", { name: "Go on" }));
  act(() => void vi.advanceTimersByTime(1000));
  expect(screen.getByRole("timer").textContent).toBe("1:06");
  fireEvent.click(screen.getByRole("button", { name: "Start over" }));
  expect(screen.getByRole("timer").textContent).toBe("0:00");
});

it("finds lines, and hides a level", async () => {
  const user = userEvent.setup();
  render(
    <LogsExplorer
      entries={[
        { id: "1", time: "2027-05-04T07:40:02.120Z", source: "gate", text: "Opened" },
        { id: "2", time: "2027-05-04T07:41:00Z", level: "error", text: "No answer" },
      ]}
    />,
  );
  await expectReadable();
  expect(screen.getByText("07:40:02.120")).toBeTruthy();
  await user.click(screen.getByRole("button", { name: /error/ }));
  expect(screen.queryByText("No answer")).toBeNull();
  await user.type(screen.getByRole("searchbox"), "nothing");
  expect(screen.getByText("No line fits these filters")).toBeTruthy();
});

it("puts the largest first", async () => {
  render(
    <BarList
      title="Pier"
      unit="Trips"
      limit={2}
      items={[
        { label: "A", value: 2 },
        { label: "B", value: 9, href: "#b" },
        { label: "C", value: 5 },
      ]}
    />,
  );
  await expectReadable();
  expect(screen.getAllByRole("listitem").map((each) => each.textContent)).toEqual([
    expect.stringMatching(/^B.*9/),
    expect.stringMatching(/^C.*5/),
  ]);
  expect(screen.getByRole("link", { name: "B" })).toBeTruthy();
});

it("says how far each ring is in words", async () => {
  render(
    <ActivityRings
      label="Today"
      rings={[
        { label: "Trips", value: 18, goal: 24 },
        { label: "Steps", value: 9200, goal: 8000 },
      ]}
    />,
  );
  await expectReadable();
  const group = screen.getByRole("group", { name: "Today" });
  expect(group.textContent).toContain("75%");
  expect(group.textContent).toContain("115%");
});

const plans = [
  { id: "day", name: "Day", price: { monthly: "$12", yearly: "$9" } },
  { id: "crew", name: "Crew", price: { monthly: "$32", yearly: "$26" } },
];

it("shows each plan, and the price by the year", async () => {
  const user = userEvent.setup();
  const pay = vi.fn();
  render(
    <PlanMatrix
      plans={plans}
      onBillingChange={pay}
      groups={[{ label: "Trips", rows: [{ label: "Bikes", values: { day: false, crew: true } }] }]}
    />,
  );
  await expectReadable();
  expect(screen.getByText("Not included")).toBeTruthy();
  expect(screen.getByText("Included")).toBeTruthy();
  await user.click(screen.getByRole("radio", { name: "Yearly" }));
  expect(pay).toHaveBeenCalledWith("yearly");
  expect(screen.getByText("$26")).toBeTruthy();
});

it("asks before it signs a device out, and says so when that fails", async () => {
  const user = userEvent.setup();
  const revoke = vi.fn().mockRejectedValueOnce(new Error("No")).mockResolvedValue(undefined);
  render(
    <ActiveSessions
      onRevoke={revoke}
      sessions={[
        { id: "1", device: "Laptop", current: true },
        { id: "2", device: "Phone" },
      ]}
    />,
  );
  await expectReadable();
  expect(screen.getAllByRole("button", { name: /^Sign out/ })).toHaveLength(1);
  await user.click(screen.getByRole("button", { name: "Sign out Phone" }));
  const ask = await screen.findByRole("dialog");
  await user.click(within(ask).getByRole("button", { name: "Sign out" }));
  expect(revoke).toHaveBeenCalledWith("2");
  expect(screen.getAllByText("Phone").length).toBeGreaterThan(0);
  await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: /Sign out|Try again/ }));
  expect(await screen.findByText("Phone is signed out")).toBeTruthy();
});

it("checks a step off, and counts what is left", async () => {
  const user = userEvent.setup();
  const done = vi.fn();
  render(
    <OnboardingChecklist
      title="Start"
      onDoneChange={done}
      steps={[
        { id: "a", label: "Name" },
        { id: "b", label: "Pier", locked: "Name it first." },
      ]}
    />,
  );
  await expectReadable();
  await user.click(screen.getByRole("checkbox", { name: "Name" }));
  expect(done).toHaveBeenLastCalledWith(["a"]);
  expect(screen.getByRole("status").textContent).toContain("1 left");
  expect(screen.getByRole<HTMLButtonElement>("checkbox", { name: "Pier" }).disabled).toBe(true);
  await user.click(screen.getByRole("button", { name: "Hide the steps" }));
  expect(screen.getByRole("button", { name: "Show the steps" }).getAttribute("aria-expanded")).toBe("false");
});

it("says whether it is saved, and tries again", async () => {
  const user = userEvent.setup();
  const again = vi.fn();
  const { rerender } = render(<AutosaveStatus state="saving" />);
  expect(screen.getByRole("status").textContent).toBe("Saving");
  rerender(<AutosaveStatus state="error" onRetry={again} />);
  await expectReadable();
  expect(screen.getByRole("status").getAttribute("aria-live")).toBe("assertive");
  await user.click(screen.getByRole("button", { name: "Try again" }));
  expect(again).toHaveBeenCalledOnce();
});

it("only has a button when a text is cut", async () => {
  const watch: (() => void)[] = [];
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(run: () => void) {
        watch.push(run);
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  const tall = vi.spyOn(Element.prototype, "scrollHeight", "get").mockReturnValue(400);
  render(<ExpandableText lines={2}>A long story</ExpandableText>);
  expect(screen.queryByRole("button")).toBeNull();
  act(() => watch.forEach((run) => run()));
  await expectReadable();
  fireEvent.click(screen.getByRole("button", { name: "Show more" }));
  expect(screen.getByRole("button", { name: "Show less" }).getAttribute("aria-expanded")).toBe("true");
  tall.mockRestore();
});

/** A microphone and a recorder, as a browser has them. */
export function giveMicrophone(answer: () => Promise<unknown>) {
  const stop = vi.fn();
  const stream = { getTracks: () => [{ stop }] };
  vi.stubGlobal(
    "MediaRecorder",
    class {
      state = "inactive";
      mimeType = "audio/webm";
      ondataavailable?: (event: unknown) => void;
      onstop?: () => void;
      start() {
        this.state = "recording";
      }
      pause() {
        this.state = "paused";
      }
      resume() {
        this.state = "recording";
      }
      stop() {
        this.state = "inactive";
        this.ondataavailable?.({ data: new Blob(["sound"]) });
        this.onstop?.();
      }
    },
  );
  Object.defineProperty(navigator, "mediaDevices", {
    configurable: true,
    value: { getUserMedia: () => answer().then(() => stream) },
  });
  return stop;
}

it("records, pauses, and lets go of the microphone", async () => {
  const user = userEvent.setup();
  const stop = giveMicrophone(() => Promise.resolve());
  const recorded = vi.fn();
  render(<VoiceRecorder onRecorded={recorded} />);
  await expectReadable();
  await user.click(screen.getByRole("button", { name: "Record" }));
  expect(screen.getByRole("status").textContent).toBe("Recording");
  await user.click(screen.getByRole("button", { name: "Pause" }));
  expect(screen.getByRole("status").textContent).toBe("Paused");
  await user.click(screen.getByRole("button", { name: "Go on" }));
  await user.click(screen.getByRole("button", { name: "Stop" }));
  expect(recorded.mock.calls[0][0].blob).toBeInstanceOf(Blob);
  expect(stop).toHaveBeenCalled();
  await user.click(screen.getByRole("button", { name: "Throw it away" }));
  expect(screen.getByText("Ready to record")).toBeTruthy();
});

it("throws a recording away while it runs, and never passes it on", async () => {
  const user = userEvent.setup();
  const stop = giveMicrophone(() => Promise.resolve());
  const recorded = vi.fn();
  const { unmount } = render(<VoiceRecorder onRecorded={recorded} />);
  await user.click(screen.getByRole("button", { name: "Record" }));
  await user.click(screen.getByRole("button", { name: "Throw it away" }));
  expect(stop).toHaveBeenCalledOnce();
  await user.click(screen.getByRole("button", { name: "Record" }));
  unmount();
  expect(stop).toHaveBeenCalledTimes(2);
  expect(recorded).not.toHaveBeenCalled();
});

it("says what to do when the microphone is blocked", async () => {
  const user = userEvent.setup();
  giveMicrophone(() => Promise.reject(Object.assign(new Error("No"), { name: "NotAllowedError" })));
  render(<VoiceRecorder />);
  await user.click(screen.getByRole("button", { name: "Record" }));
  expect(screen.getAllByText(/microphone is blocked/).length).toBeGreaterThan(0);
  await expectReadable();
  expect(screen.getByRole<HTMLButtonElement>("button", { name: "Record" }).disabled).toBe(false);
});

it("shows what is behind a link, without a picture that is broken", async () => {
  const { container, rerender } = render(
    <LinkPreview href="https://www.example.com/a?b=1" title="A page" image="/none.png" />,
  );
  await expectReadable();
  expect(screen.getByRole("link").textContent).toContain("example.com");
  expect(screen.getByRole("link").getAttribute("rel")).toBe("noreferrer");
  fireEvent.error(container.querySelector("img")!);
  expect(container.querySelector("img")).toBeNull();
  rerender(<LinkPreview loading href="https://example.com" />);
  expect(screen.queryByRole("link")).toBeNull();
  expect(screen.getByRole("status").textContent).toBe("Loading example.com");
});

it("finds an icon by another word, and picks it with the keyboard", async () => {
  const user = userEvent.setup();
  const pick = vi.fn();
  render(
    <IconPicker
      icons={{ BellIcon, StarIcon, HomeIcon }}
      catalog={[
        { name: "Bell", category: "Media", tags: ["alert", "ring"] },
        { name: "Star", category: "Media" },
        { name: "Home", category: "Places" },
      ]}
      onValueChange={pick}
    />,
  );
  await expectReadable();
  screen.getByRole("option", { name: "Bell" }).focus();
  await user.keyboard("{ArrowRight}{Enter}");
  expect(pick).toHaveBeenLastCalledWith("Star");
  expect(screen.getByRole("option", { name: "Star" }).getAttribute("aria-selected")).toBe("true");
  await user.type(screen.getByRole("searchbox"), "ring");
  expect(screen.getAllByRole("option")).toHaveLength(1);
  await user.clear(screen.getByRole("searchbox"));
  await user.click(screen.getByRole("button", { name: /Group/ }));
  await user.click(screen.getByRole("menuitemradio", { name: "Places" }));
  expect(screen.getAllByRole("option").map((each) => each.getAttribute("aria-label"))).toEqual(["Home"]);
});
