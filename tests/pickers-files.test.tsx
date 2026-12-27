import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { Attachment } from "@/components/ui/attachment";
import { Bracket } from "@/components/ui/bracket";
import { ChatHistory } from "@/components/ui/chat-history";
import { EmojiPicker } from "@/components/ui/emoji-picker";
import { Feedback } from "@/components/ui/feedback";
import { Poll } from "@/components/ui/poll";
import { PreviewRail } from "@/components/ui/preview-rail";
import { ScrollProgress } from "@/components/ui/scroll-progress";
import { SeatPicker } from "@/components/ui/seat-picker";
import { TraceWaterfall } from "@/components/ui/trace-waterfall";
import { expectReadable } from "./setup";

const name = () => document.activeElement?.getAttribute("aria-label");

it("finds an emoji by name or by meaning, and goes through them with the arrows", async () => {
  const user = userEvent.setup();
  const pick = vi.fn();
  render(<EmojiPicker onPick={pick} />);
  await expectReadable();
  await user.click(screen.getByRole("searchbox"));
  await user.keyboard("{ArrowDown}");
  expect(name()).toBe("Grin");
  await user.keyboard("{ArrowRight}{ArrowDown}");
  expect(name()).toBe("Wink");
  await user.keyboard("{Home}");
  expect(name()).toBe("Upside down");
  await user.keyboard("{ArrowUp}{ArrowUp}");
  expect(document.activeElement).toBe(screen.getByRole("searchbox"));
  await user.keyboard("tada{Enter}");
  expect(pick).toHaveBeenLastCalledWith("🎉", "Celebration");
  expect(screen.getAllByRole("button")).toHaveLength(1);
  await user.click(screen.getByRole("button", { name: "Celebration" }));
  expect(pick).toHaveBeenCalledTimes(2);
  await user.keyboard("{ArrowUp}zzzz");
  expect(screen.getAllByText("Nothing found").length).toBeGreaterThan(0);
});

it("has one stop for Tab, and goes from one group into the next", async () => {
  const user = userEvent.setup();
  render(<EmojiPicker />);
  const all = within(screen.getByRole("group", { name: "Smileys" })).getAllByRole("button");
  expect(document.querySelectorAll('[data-emoji][tabindex="0"]')).toHaveLength(1);
  act(() => all.at(-1)!.focus());
  await user.keyboard("{ArrowRight}");
  expect(name()).toBe("Wave");
  const seen = [...document.querySelectorAll("[data-emoji]")].map((each) => each.getAttribute("aria-label"));
  expect(new Set(seen).size).toBe(seen.length);
});

it("picks seats, up to as many as allowed, and never one that is taken", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(
    <SeatPicker
      max={2}
      taken={["A2"]}
      onValueChange={change}
      rows={[
        { name: "A", seats: [1, 2, null, 3] },
        { name: "B", seats: [1, null, null, 3] },
      ]}
    />,
  );
  await expectReadable();
  await user.click(screen.getByRole("button", { name: "Row A, seat 2, Taken" }));
  expect(change).not.toHaveBeenCalled();
  await user.click(screen.getByRole("button", { name: "Row A, seat 1, Free" }));
  await user.keyboard("{ArrowRight}{ArrowRight}");
  expect(name()).toBe("Row A, seat 3, Free");
  await user.keyboard("{ArrowDown}");
  expect(name()).toBe("Row B, seat 3, Free");
  await user.keyboard(" ");
  expect(change).toHaveBeenLastCalledWith(["A1", "B3"]);
  await user.keyboard("{Home}{Enter}");
  expect(change).toHaveBeenCalledTimes(2);
  await user.click(screen.getByRole("button", { name: "Row A, seat 1, Picked" }));
  expect(change).toHaveBeenLastCalledWith(["B3"]);
});

it("lets the next seat take the place of the only one", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(<SeatPicker max={1} defaultValue={["A1"]} onValueChange={change} rows={[{ name: "A", seats: [1, 2] }]} />);
  await user.click(screen.getByRole("button", { name: /seat 2/ }));
  expect(change).toHaveBeenCalledWith(["A2"]);
});

it("says what a file is, and has named buttons", async () => {
  const user = userEvent.setup();
  const remove = vi.fn();
  render(<Attachment name="times.pdf" bytes={248000} href="/times.pdf" onRemove={remove} />);
  await expectReadable();
  expect(screen.getByText("PDF · 248 KB")).toBeTruthy();
  const link = screen.getByRole("link", { name: "Download times.pdf" });
  expect(link.getAttribute("download")).toBe("times.pdf");
  await user.click(screen.getByRole("button", { name: "Remove times.pdf" }));
  expect(remove).toHaveBeenCalledOnce();
});

it("marks the open conversation, and searches them", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(
    <ChatHistory
      defaultValue="a"
      onValueChange={change}
      chats={[
        { id: "a", title: "Tickets", time: "09:12" },
        { id: "b", title: "Weather", href: "#b" },
      ]}
    />,
  );
  await expectReadable();
  expect(screen.getByRole("button", { name: /Tickets/ }).getAttribute("aria-current")).toBe("page");
  await user.click(screen.getByRole("link", { name: "Weather" }));
  expect(change).toHaveBeenCalledWith("b");
  await user.type(screen.getByRole("searchbox"), "tick");
  expect(screen.queryByRole("link")).toBeNull();
  await user.type(screen.getByRole("searchbox"), "xx");
  expect(screen.getByRole("status").textContent).toBe("Nothing here");
});

it("puts every span on one scale, in a table", async () => {
  render(
    <TraceWaterfall
      spans={[
        {
          id: "1",
          name: "Load",
          start: 0,
          duration: 2000,
          children: [{ id: "2", name: "Ask", start: 500, duration: 1000 }],
        },
      ]}
    />,
  );
  await expectReadable();
  const rows = screen.getAllByRole("row");
  expect(rows).toHaveLength(3);
  expect(rows[2].textContent).toContain("1.00 s");
  expect(rows[2].querySelector<HTMLElement>("[style*=width]")!.style.width).toBe("50%");
  expect(within(rows[2]).getByRole("rowheader").textContent).toContain("Inside, 1 deep");
});

it("says who won, and who is not known yet", async () => {
  render(
    <Bracket
      label="Cup"
      rounds={[
        {
          name: "Final",
          matches: [
            {
              id: "1",
              sides: [
                { name: "Market", score: 3 },
                { name: "River", score: 1 },
              ],
              winner: 0,
            },
          ],
        },
        { name: "Next", matches: [{ id: "2", sides: [{ name: "Market" }] }] },
      ]}
    />,
  );
  await expectReadable();
  expect(screen.getAllByText("Market")[0].closest("li")!.textContent).toBe("MarketWinner3");
  expect(screen.getByText("Not known yet")).toBeTruthy();
});

it("turns the choices into a result, once", async () => {
  const user = userEvent.setup();
  const vote = vi.fn();
  render(
    <Poll
      question="Window or aisle?"
      onVote={vote}
      options={[
        { value: "w", label: "Window", votes: 2 },
        { value: "a", label: "Aisle", votes: 1 },
      ]}
    />,
  );
  await expectReadable();
  expect(screen.queryByText("67%")).toBeNull();
  await user.click(screen.getByRole("button", { name: "Aisle" }));
  expect(vote).toHaveBeenCalledWith("a");
  expect(screen.getAllByText("50%")).toHaveLength(2);
  expect(screen.getByText("Your vote").closest("li")!.textContent).toContain("Aisle");
  expect(screen.getByRole("status").textContent).toBe("4 votes");
  expect(screen.queryByRole("button")).toBeNull();
  await expectReadable();
});

it("sends stars and words, and can try again", async () => {
  const user = userEvent.setup();
  const send = vi.fn().mockRejectedValueOnce(new Error("no")).mockResolvedValueOnce(null);
  render(<Feedback onSend={send} />);
  await expectReadable();
  const button = screen.getByRole<HTMLButtonElement>("button", { name: "Send" });
  await user.click(button);
  expect(send).not.toHaveBeenCalled();
  await user.click(screen.getAllByRole("radio")[3]);
  await user.type(screen.getByRole("textbox"), " Good ");
  await user.click(button);
  expect(await screen.findByText("That did not work. Try again.")).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Send" }));
  expect(send).toHaveBeenLastCalledWith({ rating: 4, comment: "Good" });
  expect((await screen.findByText("Thank you")).closest("[role=status]")).toBe(document.activeElement);
});

it("follows the part that scrolls", () => {
  const change = vi.fn();
  render(
    <div data-testid="box" style={{ overflowY: "auto" }}>
      <ScrollProgress of="parent" onValueChange={change} />
    </div>,
  );
  const box = screen.getByTestId("box");
  Object.defineProperties(box, { scrollHeight: { value: 300 }, clientHeight: { value: 100 } });
  box.scrollTop = 50;
  fireEvent.scroll(box);
  expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("25");
  expect(change).toHaveBeenLastCalledWith(25);
});

it("shows the picked picture large, with the arrows and by a press", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(
    <PreviewRail
      onValueChange={change}
      items={["a", "b", "c"].map((id) => ({ id, src: `/${id}.jpg`, alt: `Picture ${id}` }))}
    />,
  );
  await expectReadable();
  await user.click(screen.getByRole("button", { name: "2: Picture b" }));
  expect(screen.getByRole("img").getAttribute("src")).toBe("/b.jpg");
  await user.keyboard("{ArrowRight}");
  expect(name()).toBe("3: Picture c");
  expect(change).toHaveBeenLastCalledWith("c");
  expect(screen.getByRole<HTMLButtonElement>("button", { name: "Next picture" }).disabled).toBe(true);
  await user.click(screen.getByRole("button", { name: "Picture before" }));
  expect(screen.getByText("2 / 3")).toBeTruthy();
});
