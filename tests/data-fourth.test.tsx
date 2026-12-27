import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { BookingPicker } from "@/components/ui/booking-picker";
import { DataToolbar } from "@/components/ui/data-toolbar";
import { FolderPreview } from "@/components/ui/folder-preview";
import { GanttChart } from "@/components/ui/gantt-chart";
import { ImageHotspots } from "@/components/ui/image-hotspots";
import { ImageZoom } from "@/components/ui/image-zoom";
import { PinnedList } from "@/components/ui/pinned-list";
import { PropertyInspector } from "@/components/ui/property-inspector";
import { StepPlayer } from "@/components/ui/step-player";
import { SubscriptionCalendar } from "@/components/ui/subscription-calendar";
import { Survey } from "@/components/ui/survey";
import { expectReadable } from "./setup";

it("keeps the search, the filters, the order and the layout in one value", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(
    <DataToolbar
      facets={[{ id: "state", label: "State", options: ["Late", "On time"] }]}
      sorts={[
        { value: "name", label: "Name" },
        { value: "next", label: "Next" },
      ]}
      layouts={[
        { value: "list", label: "List", icon: <i /> },
        { value: "tiles", label: "Tiles", icon: <i /> },
      ]}
      count="4 ferries"
      onValueChange={change}
    />,
  );
  await expectReadable();
  await user.type(screen.getByRole("searchbox", { name: "Search" }), "au");
  expect(change).toHaveBeenLastCalledWith({ search: "au", filters: {}, sort: "name", layout: "list" });
  await user.click(screen.getByRole("button", { name: /Filters/ }));
  await user.click(screen.getByRole("checkbox", { name: "Late" }));
  expect(change.mock.lastCall![0].filters).toEqual({ state: ["Late"] });
  await user.click(screen.getByRole("radio", { name: "Tiles" }));
  expect(change.mock.lastCall![0].layout).toBe("tiles");
  await user.click(screen.getByRole("button", { name: "Remove State: Late" }));
  expect(change.mock.lastCall![0].filters).toEqual({ state: [] });
  expect(screen.getByRole("status").textContent).toBe("4 ferries");
});

it("draws tasks over days, and goes through them with the arrow keys", async () => {
  const user = userEvent.setup();
  const press = vi.fn();
  render(
    <GanttChart
      label="Refit"
      onTaskPress={press}
      tasks={[
        { id: "a", title: "Dock", start: "2026-06-01", end: "2026-06-03", done: 40 },
        { id: "b", title: "Sail", start: "2026-06-05" },
      ]}
    />,
  );
  await expectReadable();
  const [dock, sail] = [screen.getByRole("button", { name: /Dock/ }), screen.getByRole("button", { name: /Sail/ })];
  expect(dock.textContent).toContain("40% done");
  await user.tab();
  expect(document.activeElement).toBe(dock);
  await user.keyboard("{ArrowRight}{ArrowRight}");
  expect(screen.getByRole("status").textContent).toMatch(/Jun 2, 2026: Dock/);
  await user.keyboard("{ArrowDown}{Enter}");
  expect(document.activeElement).toBe(sail);
  expect(press.mock.lastCall![0].id).toBe("b");
});

it("pins a row, and the focus goes along", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(
    <PinnedList
      defaultValue={["b"]}
      onValueChange={change}
      items={[
        { id: "a", label: "Aurora", href: "#a" },
        { id: "b", label: "Heron" },
        { id: "c", label: "Tern" },
      ]}
    />,
  );
  await expectReadable();
  const pinned = () =>
    within(screen.getByRole("region", { name: "Pinned" }))
      .getAllByRole("listitem")
      .map((row) => row.textContent);
  await user.click(screen.getByRole("button", { name: "Pin Aurora" }));
  expect(change).toHaveBeenLastCalledWith(["b", "a"]);
  expect(pinned()).toEqual(["Heron", "Aurora"]);
  expect(document.activeElement?.getAttribute("aria-label")).toBe("Unpin Aurora");
  expect(screen.getByRole("status").textContent).toBe("Aurora is pinned, 2 of 2");
  await user.keyboard(" ");
  expect(change).toHaveBeenLastCalledWith(["b"]);
});

it("works out which day something is paid, also in a short month", async () => {
  const user = userEvent.setup();
  render(
    <SubscriptionCalendar
      defaultMonth="2026-02-01"
      items={[
        { id: "a", name: "Radio", price: 9, since: "2025-12-31" },
        { id: "b", name: "Weather", price: 2, since: "2026-02-03", every: "week" },
        { id: "c", name: "Berth", price: 99, since: "2025-06-10", every: "year" },
      ]}
    />,
  );
  await expectReadable();
  expect(screen.getByText("$17.00")).toBeTruthy();
  const last = screen.getByRole("button", { name: /Feb 28.*Radio/ });
  await user.click(last);
  expect(screen.getByRole("dialog").textContent).toContain("Every month");
  await user.keyboard("{Escape}");
  await user.click(screen.getByRole("button", { name: "The next month" }));
  expect(screen.getByRole("button", { name: /Mar 31.*Radio/ })).toBeTruthy();
});

it("books a free time, and says when it did not work", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  const book = vi.fn().mockRejectedValueOnce(new Error("taken")).mockResolvedValue(undefined);
  render(
    <BookingPicker
      title="A look"
      minutes={45}
      zone="Nairobi time"
      hours={12}
      onValueChange={change}
      onBook={book}
      days={[
        { day: "2026-06-23", times: ["09:00", { time: "10:00", taken: true }] },
        { day: "2026-06-24", times: ["14:00"] },
      ]}
    />,
  );
  await expectReadable();
  expect(screen.getByRole("group", { name: "A look" })).toBeTruthy();
  expect(screen.getByRole<HTMLInputElement>("radio", { name: /10:00/ }).disabled).toBe(true);
  const button = screen.getByRole<HTMLButtonElement>("button", { name: "Book" });
  expect(button.disabled).toBe(true);
  await user.click(screen.getByRole("radio", { name: /9:00/ }));
  expect(change).toHaveBeenLastCalledWith("2026-06-23T09:00");
  expect(screen.getByRole("status").textContent).toBe("Tuesday, June 23, 9:00 AM to 9:45 AM");
  await user.click(button);
  await waitFor(() => expect(screen.getByRole("status").textContent).toContain("did not work"));
  await user.click(screen.getByRole("button", { name: /June 24|Jun 24/ }));
  expect(change).toHaveBeenLastCalledWith(null);
  await user.click(screen.getByRole("radio", { name: /2:00/ }));
  await user.click(button);
  expect(book).toHaveBeenLastCalledWith("2026-06-24T14:00");
});

it("asks one question at a time, and lets people look it over", async () => {
  const user = userEvent.setup();
  const send = vi.fn();
  render(
    <Survey
      title="Crossing"
      onSubmit={send}
      questions={[
        { id: "how", title: "How was it?", kind: "scale", ends: ["Bad", "Good"] },
        { id: "used", title: "What did you use?", kind: "many", options: ["Deck", "Bar"], optional: true },
        { id: "why", title: "Why?", options: ["Work", { value: "out", label: "A day out" }] },
        { id: "more", title: "More?", kind: "words", optional: true },
      ]}
    />,
  );
  await expectReadable();
  await user.click(screen.getByRole("button", { name: "Next" }));
  expect(screen.getByText("Answer this one first.")).toBeTruthy();
  await user.click(screen.getByRole("radio", { name: "5 of 5, Good" }));
  await user.click(screen.getByRole("button", { name: "Next" }));
  await expectReadable();
  await user.click(screen.getByRole("button", { name: "Skip" }));
  await user.click(screen.getByRole("radio", { name: "A day out" }));
  await user.click(screen.getByRole("button", { name: "Next" }));
  await user.type(screen.getByRole("textbox", { name: "More?" }), "No");
  await user.click(screen.getByRole("button", { name: "Next" }));
  await expectReadable();
  expect(document.activeElement?.textContent).toContain("Look it over");
  expect(screen.getByText("No answer")).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Change: Why?" }));
  expect(screen.getByRole<HTMLInputElement>("radio", { name: "A day out" }).checked).toBe(true);
  await user.click(screen.getByRole("button", { name: "Next" }));
  await user.click(screen.getByRole("button", { name: "Next" }));
  await user.click(screen.getByRole("button", { name: "Send" }));
  expect(send).toHaveBeenCalledWith({ how: 5, why: "out", more: "No" });
  await waitFor(() => expect(screen.getByRole("status").textContent).toBe("Thank you"));
});

it("goes closer with a press, the buttons and the keys", async () => {
  const user = userEvent.setup();
  const zoom = vi.fn();
  render(<ImageZoom src="/pier.jpg" alt="A pier" onZoomChange={zoom} />);
  await expectReadable();
  const frame = screen.getByRole("group", { name: "A pier" });
  const picture = screen.getByRole("img", { name: "A pier" });
  await user.tab();
  expect(document.activeElement).toBe(frame);
  await user.keyboard("{+}{+}");
  expect(zoom).toHaveBeenLastCalledWith(2);
  const before = picture.style.transform;
  await user.keyboard("{ArrowRight}");
  expect(picture.style.transform).not.toBe(before);
  await user.keyboard("0");
  expect(zoom).toHaveBeenLastCalledWith(1);
  fireEvent.pointerDown(frame, { clientX: 10, clientY: 10, button: 0 });
  fireEvent.pointerUp(window, { clientX: 10, clientY: 10 });
  expect(zoom).toHaveBeenLastCalledWith(2.5);
  await user.click(screen.getByRole("button", { name: "As it was" }));
  expect(screen.getByRole("status").textContent).toBe("100%");
  fireEvent.error(picture);
  expect(screen.getByRole("alert").textContent).toBe("This picture did not load.");
});

it("shows a glass over a picture, with the keyboard too", async () => {
  const user = userEvent.setup();
  const { container } = render(<ImageZoom mode="glass" src="/pier.jpg" alt="A pier" />);
  const glass = () => container.querySelector<HTMLElement>("[data-glass]");
  fireEvent.pointerMove(screen.getByRole("group"), { clientX: 5, clientY: 5 });
  expect(glass()).toBeTruthy();
  fireEvent.pointerLeave(screen.getByRole("group"));
  expect(glass()).toBeNull();
  await user.tab();
  await user.keyboard("{Enter}{ArrowRight}");
  expect(glass()!.style.left).toMatch(/^55/);
  await user.keyboard("{Escape}");
  expect(glass()).toBeNull();
});

it("opens the places on a picture one after another", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(
    <ImageHotspots
      src="/f.jpg"
      alt="A ferry"
      onOpenChange={change}
      spots={[
        { id: "a", x: 20, y: 30, title: "Bridge", content: "Two people" },
        { id: "b", x: 60, y: 40, title: "Deck", content: "Open" },
      ]}
    />,
  );
  await expectReadable();
  const first = screen.getByRole("button", { name: "1. Bridge" });
  expect(first.closest("li")!.style.left).toBe("20%");
  await user.click(first);
  expect(screen.getByRole("dialog", { name: "Bridge" }).textContent).toContain("Two people");
  await user.keyboard("{Escape}");
  expect(change).toHaveBeenLastCalledWith(null);
  first.focus();
  await user.keyboard("{ArrowRight}");
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "2. Deck" }));
  await user.keyboard("{Enter}");
  expect(change).toHaveBeenLastCalledWith("b");
});

it("shows a folder as a link, a button, or neither", async () => {
  const user = userEvent.setup();
  const open = vi.fn();
  render(
    <>
      <FolderPreview name="Photos" count={24} files={[{ name: "a.jpg", picture: "/a.jpg" }]} onOpen={open} />
      <FolderPreview name="Papers" files={[{ name: "a" }]} href="#p" />
      <FolderPreview name="Old" disabled href="#o" />
    </>,
  );
  await expectReadable();
  await user.click(screen.getByRole("button", { name: /Photos.*24 files/ }));
  expect(open).toHaveBeenCalledOnce();
  expect(screen.getByRole("link").textContent).toBe("Papers1 file");
  expect(screen.getByText("Empty")).toBeTruthy();
});

it("plays through the steps, and stops at the last", async () => {
  vi.useFakeTimers();
  const [step, playing] = [vi.fn(), vi.fn()];
  render(
    <StepPlayer
      label="Route"
      steps={["Leave", "Bridge", "Arrive"]}
      interval={1000}
      onValueChange={step}
      onPlayingChange={playing}
    />,
  );
  const bar = screen.getByRole<HTMLInputElement>("slider", { name: "Route" });
  expect(bar.getAttribute("aria-valuetext")).toBe("Step 1 of 3, Leave");
  fireEvent.click(screen.getByRole("button", { name: "Play" }));
  act(() => void vi.advanceTimersByTime(1000));
  expect(step).toHaveBeenLastCalledWith(1);
  // It waits while the bar is held.
  fireEvent.pointerDown(bar);
  act(() => void vi.advanceTimersByTime(3000));
  expect(step).toHaveBeenCalledTimes(1);
  fireEvent.pointerUp(bar);
  act(() => void vi.advanceTimersByTime(1000));
  act(() => void vi.advanceTimersByTime(1000));
  expect(playing).toHaveBeenLastCalledWith(false);
  expect(screen.getByRole<HTMLButtonElement>("button", { name: "The next step" }).disabled).toBe(true);
  fireEvent.click(screen.getByRole("button", { name: "Play" }));
  expect(step).toHaveBeenLastCalledWith(0);
  fireEvent.change(bar, { target: { value: "2" } });
  expect(step).toHaveBeenLastCalledWith(2);
  vi.useRealTimers();
  await expectReadable();
});

it("sets the properties of one thing, and puts them back", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(
    <PropertyInspector
      title="Ferry"
      onValueChange={change}
      groups={[
        {
          label: "Shape",
          items: [
            { id: "round", label: "Corners", kind: "slider", default: 12, max: 32 },
            { id: "width", label: "Width", kind: "number", default: 240 },
          ],
        },
        {
          label: "Name",
          items: [
            { id: "name", label: "Title", kind: "text", default: "" },
            { id: "on", label: "Show it", kind: "switch", default: true },
            { id: "side", label: "Side", kind: "choice", default: "Left", options: ["Left", "Right"] },
          ],
        },
      ]}
    />,
  );
  await expectReadable();
  await user.click(screen.getByRole("switch", { name: "Show it" }));
  expect(change).toHaveBeenLastCalledWith({ on: false }, "on");
  await user.type(screen.getByRole("textbox", { name: "Title" }), "A");
  expect(change).toHaveBeenLastCalledWith({ on: false, name: "A" }, "name");
  await user.click(screen.getByRole("button", { name: "Put back Show it" }));
  expect(change).toHaveBeenLastCalledWith({ name: "A" }, "on");
  expect(document.activeElement).toBe(screen.getByRole("switch", { name: "Show it" }));
  const group = screen.getByRole("button", { name: "Name" });
  await user.click(group);
  expect(group.getAttribute("aria-expanded")).toBe("false");
  expect(group.textContent).toContain("1 changed");
  await user.click(screen.getByRole("button", { name: "Put all back" }));
  expect(change).toHaveBeenLastCalledWith({}, "");
});
