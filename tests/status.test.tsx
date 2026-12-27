import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { EmptyState } from "@/components/ui/empty-state";
import { LiveStatusPill } from "@/components/ui/live-status-pill";
import { Loader } from "@/components/ui/loader";
import { NotificationCenter } from "@/components/ui/notification-center";
import { PullToRefresh } from "@/components/ui/pull-to-refresh";
import { Tour } from "@/components/ui/tour";
import { expectReadable } from "./setup";

afterEach(() => vi.useRealTimers());

it("says a status in words, and opens for more", async () => {
  const user = userEvent.setup();
  const { rerender } = render(
    <LiveStatusPill status="Boats are late" tone="warning">
      Fog on the bay.
    </LiveStatusPill>,
  );
  const button = screen.getByRole("button", { name: "Boats are late" });
  await user.tab();
  await user.keyboard("{Enter}");
  expect(button.getAttribute("aria-expanded")).toBe("true");
  expect(document.getElementById(button.getAttribute("aria-controls")!)?.textContent).toBe("Fog on the bay.");
  await expectReadable();
  await user.keyboard("{Escape}");
  expect(button.getAttribute("aria-expanded")).toBe("false");
  await user.pointer([{ keys: "[TouchA>]", target: button }, { keys: "[/TouchA]" }]);
  expect(button.getAttribute("aria-expanded")).toBe("true");
  rerender(<LiveStatusPill status="On time" />);
  expect(screen.queryByRole("button")).toBeNull();
  expect(screen.getByRole("status").textContent).toBe("On time");
});

it("groups what came by day, and marks it as read", async () => {
  vi.useFakeTimers({ now: new Date(2026, 5, 24, 12), shouldAdvanceTime: true });
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
  const read = vi.fn();
  const press = vi.fn();
  const items = [
    { id: "1", title: "The 09:20 leaves from pier 4", time: "2026-06-24T09:05", unread: true },
    { id: "2", title: "Your ticket is paid", time: "2026-06-23T18:30", unread: true },
    { id: "3", title: "New timetable", time: "2026-06-12T08:00" },
  ];
  const { rerender } = render(<NotificationCenter items={items} onRead={read} onItemPress={press} />);
  expect(
    screen
      .getAllByRole("group")
      .map((group) => group.getAttribute("aria-labelledby"))
      .map((id) => document.getElementById(id!)?.textContent),
  ).toEqual(["Today", "Yesterday", "Earlier"]);
  expect(screen.getByText("Jun 12")).toBeTruthy();
  expect(screen.getByRole("status").textContent).toBe("2 unread");
  await expectReadable();
  await user.click(screen.getByRole("button", { name: /The 09:20/ }));
  expect(read).toHaveBeenLastCalledWith(["1"]);
  expect(press.mock.lastCall![0].id).toBe("1");
  await user.keyboard("{ArrowDown}");
  expect(document.activeElement?.textContent).toContain("Your ticket is paid");
  await user.click(screen.getByRole("button", { name: "Mark all as read" }));
  expect(read).toHaveBeenLastCalledWith(["2"]);
  expect(screen.queryByRole("button", { name: "Mark as read" })).toBeNull();
  rerender(<NotificationCenter items={[]} />);
  expect(screen.getByText("Nothing new. You have seen it all.")).toBeTruthy();
});

it("goes through a tour, and gives the keyboard back", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  const step = vi.fn();
  const page = (open: boolean) => (
    <>
      <button id="map">Map</button>
      <Tour
        open={open}
        onOpenChange={change}
        onStepChange={step}
        steps={[{ target: "#map", title: "The map", content: "Every boat, live." }, { title: "That is it" }]}
      />
    </>
  );
  const { rerender } = render(page(false));
  screen.getByRole("button", { name: "Map" }).focus();
  rerender(page(true));
  const panel = screen.getByRole("dialog", { name: "The map", hidden: true });
  expect(document.activeElement).toBe(panel);
  await expectReadable();
  await user.click(within(panel).getByText("Next"));
  expect(step).toHaveBeenLastCalledWith(1);
  expect(document.activeElement).toBe(screen.getByRole("dialog", { name: "That is it", hidden: true }));
  await user.click(within(panel).getByText("Back"));
  await user.keyboard("{Escape}");
  expect(change).toHaveBeenLastCalledWith(false, false);
  await user.click(within(panel).getByText("Next"));
  await user.click(within(panel).getByText("Done"));
  expect(change).toHaveBeenLastCalledWith(false, true);
  rerender(page(false));
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Map" }));
});

it("says that nothing is there, and that something is on its way", async () => {
  const { rerender } = render(
    <EmptyState title="No trips" level={2} action={<button>Book one</button>}>
      Your trips show here.
    </EmptyState>,
  );
  expect(screen.getByRole("heading", { level: 2, name: "No trips" })).toBeTruthy();
  await expectReadable();
  for (const variant of ["dots", "bar", "grid"] as const) {
    rerender(<Loader variant={variant} label="Getting the boats" />);
    expect(screen.getByRole("status").textContent).toBe("Getting the boats");
    await expectReadable();
  }
});

it("refreshes with the button, and with a pull that goes far enough", async () => {
  const user = userEvent.setup();
  let done = () => {};
  const refresh = vi.fn(() => new Promise<void>((yes) => (done = yes)));
  render(
    <PullToRefresh label="Departures" onRefresh={refresh}>
      <p>Bay line</p>
    </PullToRefresh>,
  );
  await user.click(screen.getByRole("button", { name: "Refresh" }));
  expect(refresh).toHaveBeenCalledOnce();
  expect(screen.getByRole("region").getAttribute("aria-busy")).toBe("true");
  await act(async () => done());
  expect(screen.getByRole("status").textContent).toBe("It is up to date");
  const box = screen.getByRole("region", { name: "Departures" });
  const pull = (to: number) => {
    fireEvent.touchStart(box, { touches: [{ clientY: 0 }] });
    fireEvent.touchMove(box, { touches: [{ clientY: to }] });
    fireEvent.touchEnd(box);
  };
  pull(40);
  expect(refresh).toHaveBeenCalledOnce();
  pull(260);
  expect(refresh).toHaveBeenCalledTimes(2);
  await act(async () => done());
  await waitFor(() => expect(box.getAttribute("aria-busy")).toBe("false"));
  await expectReadable();
});
