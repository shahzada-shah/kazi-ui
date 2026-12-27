import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { AgentFleet } from "@/components/ui/agent-fleet";
import { AgentSettings } from "@/components/ui/agent-settings";
import { ApprovalsInbox } from "@/components/ui/approvals-inbox";
import { AuditLog } from "@/components/ui/audit-log";
import { FeatureFlags } from "@/components/ui/feature-flags";
import { Field } from "@/components/ui/field";
import { FilePreview } from "@/components/ui/file-preview";
import { FollowButton } from "@/components/ui/follow-button";
import { ImageReferences } from "@/components/ui/image-references";
import { InpaintBrush } from "@/components/ui/inpaint-brush";
import { MediaDetails } from "@/components/ui/media-details";
import { MeetingNotes } from "@/components/ui/meeting-notes";
import { MessageActions } from "@/components/ui/message-actions";
import { OrderHistory } from "@/components/ui/order-history";
import { ResearchReport } from "@/components/ui/research-report";
import { ShareButton } from "@/components/ui/share-button";
import { ShippingCalculator } from "@/components/ui/shipping-calculator";
import { StylePresets } from "@/components/ui/style-presets";
import { SuggestionBanner } from "@/components/ui/suggestion-banner";
import { SuggestionChips } from "@/components/ui/suggestion-chips";
import { Timestamp } from "@/components/ui/timestamp";
import { Wishlist } from "@/components/ui/wishlist";
import { expectReadable } from "./setup";

it("gives a control its label, its hint and its error", async () => {
  const { rerender } = render(
    <Field label="Boat" hint="As on the hull" required>
      <input />
    </Field>,
  );
  await expectReadable();
  const field = screen.getByRole("textbox", { name: /Boat/ });
  expect(field).toHaveProperty("required", true);
  expect(document.getElementById(field.getAttribute("aria-describedby")!)?.textContent).toBe("As on the hull");
  rerender(
    <Field label="Boat" hint="As on the hull" error="There is no such boat">
      <input />
    </Field>,
  );
  expect(field.getAttribute("aria-invalid")).toBe("true");
  expect(document.getElementById(field.getAttribute("aria-describedby")!)?.textContent).toBe("There is no such boat");
  rerender(<Field label="Boat">{(control) => <textarea {...control} />}</Field>);
  expect(screen.getByRole("textbox", { name: "Boat" }).tagName).toBe("TEXTAREA");
  rerender(
    <Field group label="How it was">
      <button type="button">Good</button>
      <button type="button">Bad</button>
    </Field>,
  );
  expect(within(screen.getByRole("group", { name: "How it was" })).getAllByRole("button")).toHaveLength(2);
});

it("follows once that is saved, and goes back when it is not", async () => {
  const user = userEvent.setup();
  let settle: [() => void, (reason: Error) => void] = [() => {}, () => {}];
  const change = vi.fn(
    () =>
      new Promise<void>((done, fail) => {
        settle = [done, fail];
      }),
  );
  render(<FollowButton name="Mira" onFollowingChange={change} />);
  await user.click(screen.getByRole("button", { name: "Follow Mira" }));
  const button = screen.getByRole("button", { name: "Follow Mira" });
  expect(button.getAttribute("aria-busy")).toBe("true");
  await user.click(button);
  expect(change).toHaveBeenCalledTimes(1);
  await act(async () => settle[0]());
  await expectReadable();
  screen.getByRole("button", { name: "Following Mira" }).focus();
  await user.keyboard(" ");
  expect(change).toHaveBeenLastCalledWith(false);
  await act(async () => settle[1](new Error("no")));
  expect(screen.getByRole("button", { name: "Following Mira" })).toBeTruthy();
  expect(screen.getByRole("status").textContent).toContain("did not work");
});

it("copies a link, and gives the focus back", async () => {
  const user = userEvent.setup();
  const share = vi.fn();
  render(<ShareButton url="https://harbor.example/a" onShare={share} choices={[{ id: "print", label: "Print it" }]} />);
  const button = screen.getByRole("button", { name: "Share" });
  button.focus();
  await user.keyboard("{ArrowDown}");
  await expectReadable();
  expect(document.activeElement?.textContent).toContain("Copy link");
  await user.keyboard("{Enter}");
  expect(await navigator.clipboard.readText()).toBe("https://harbor.example/a");
  expect(share).toHaveBeenLastCalledWith("copy");
  expect(document.activeElement).toBe(button);
  await waitFor(() => expect(screen.getByRole("status").textContent).toBe("Link copied"));
  await user.click(button);
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("menu")).toBeNull();
  expect(document.activeElement).toBe(button);
  await user.click(button);
  await user.click(screen.getByRole("menuitem", { name: "Print it" }));
  expect(share).toHaveBeenLastCalledWith("print");
});

it("has one stop for what can be done with a message", async () => {
  const user = userEvent.setup();
  const [again, rate] = [vi.fn(), vi.fn()];
  render(<MessageActions text="Hello" onRegenerate={again} onRatingChange={rate} />);
  await expectReadable();
  expect(screen.queryByRole("button", { name: "Edit" })).toBeNull();
  await user.tab();
  await user.keyboard("{Enter}");
  expect(await navigator.clipboard.readText()).toBe("Hello");
  await user.keyboard("{ArrowRight}{Enter}");
  expect(again).toHaveBeenCalled();
  const good = screen.getByRole("button", { name: "Helpful" });
  await user.click(good);
  expect(rate).toHaveBeenLastCalledWith("up");
  expect(good.getAttribute("aria-pressed")).toBe("true");
  await user.click(screen.getByRole("button", { name: "Not helpful" }));
  expect(good.getAttribute("aria-pressed")).toBe("false");
  await user.click(screen.getByRole("button", { name: "Not helpful" }));
  expect(rate).toHaveBeenLastCalledWith(null);
});

it("writes what was chosen into a field", async () => {
  const user = userEvent.setup();
  const [typed, chosen] = [vi.fn(), vi.fn()];
  render(
    <>
      <SuggestionChips
        into="ask"
        onSelect={chosen}
        suggestions={["Hours", { label: "Dogs", text: "May I bring a dog?" }]}
      />
      <textarea id="ask" aria-label="Ask" onChange={(event) => typed(event.target.value)} />
    </>,
  );
  await expectReadable();
  await user.tab();
  await user.keyboard("{ArrowRight}{Enter}");
  const field = screen.getByRole<HTMLTextAreaElement>("textbox");
  expect(field.value).toBe("May I bring a dog?");
  expect(typed).toHaveBeenLastCalledWith("May I bring a dog?");
  expect(chosen).toHaveBeenLastCalledWith("May I bring a dog?");
  expect(document.activeElement).toBe(field);
  expect(field.selectionStart).toBe(field.value.length);
});

it("applies a suggestion, or says that it could not", async () => {
  const user = userEvent.setup();
  const apply = vi.fn().mockRejectedValueOnce(new Error("no")).mockResolvedValue(null);
  const state = vi.fn();
  const { unmount } = render(
    <SuggestionBanner title="Shorter" before="Long words" after="Words" onApply={apply} onStateChange={state} />,
  );
  await expectReadable();
  await user.click(screen.getByRole("button", { name: "Apply" }));
  expect(screen.getByRole("status").textContent).toContain("did not work");
  await user.click(screen.getByRole("button", { name: "Apply" }));
  expect(state).toHaveBeenLastCalledWith("applied");
  expect(screen.queryByText("Long words")).toBeNull();
  unmount();
  const dismiss = vi.fn();
  render(<SuggestionBanner title="Shorter" onDismiss={dismiss} />);
  await user.click(screen.getByRole("button", { name: "Dismiss" }));
  expect(dismiss).toHaveBeenCalled();
  expect(screen.getByText("Shorter").closest("[inert]")).toBeTruthy();
});

it("turns a flag back when that was not saved", async () => {
  const user = userEvent.setup();
  const change = vi.fn().mockRejectedValue(new Error("no"));
  render(
    <FeatureFlags
      onFlagChange={change}
      flags={[
        { id: "a", name: "seat-map", rollout: 25 },
        { id: "b", name: "night-ferry", on: true, locked: true },
      ]}
    />,
  );
  await expectReadable();
  await user.click(screen.getByRole("switch", { name: "seat-map" }));
  expect(change).toHaveBeenCalledWith("a", true);
  expect((await screen.findByRole("alert")).textContent).toContain("did not work");
  expect(
    screen.getByRole("switch", { name: "seat-map" }).getAttribute("aria-checked") ??
      String(screen.getByRole<HTMLInputElement>("switch", { name: "seat-map" }).checked),
  ).toBe("false");
  expect(screen.getByRole("switch", { name: "night-ferry" })).toHaveProperty("disabled", true);
  await user.type(screen.getByRole("searchbox"), "night");
  expect(screen.getAllByRole("switch")).toHaveLength(1);
  await user.type(screen.getByRole("searchbox"), "x");
  expect(screen.getByText('No flag fits "nightx"')).toBeTruthy();
});

it("narrows a log down to a person", async () => {
  const user = userEvent.setup();
  const more = vi.fn();
  render(
    <AuditLog
      onMore={more}
      events={[
        { id: "1", actor: "Mira", action: "price.changed", target: "Ticket", date: "2026-06-12T09:42:00Z" },
        { id: "2", actor: "Jonas", action: "key.removed", date: "2026-06-11T09:42:00Z" },
      ]}
    />,
  );
  await expectReadable();
  expect(screen.getAllByRole("listitem")).toHaveLength(2);
  await user.click(screen.getByRole("button", { name: /Who/ }));
  await user.click(screen.getByRole("menuitemradio", { name: "Jonas" }));
  expect(screen.getAllByRole("listitem")).toHaveLength(1);
  expect(screen.getByText("1 of 2")).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Show more" }));
  expect(more).toHaveBeenCalled();
});

it("writes a day without a time as that day, wherever people are", () => {
  render(<Timestamp value="2026-06-10" format="absolute" timeZone="America/Los_Angeles" note={false} />);
  expect(screen.getByText("Jun 10, 2026")).toBeTruthy();
});

it("goes through the pages of a file", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(
    <FilePreview
      name="plan.pdf"
      href="/plan.pdf"
      onPageChange={change}
      pages={[{ content: <p>One</p> }, { content: <p>Two</p> }]}
    />,
  );
  await expectReadable();
  expect(screen.getByRole("link", { name: "Download" }).getAttribute("href")).toBe("/plan.pdf");
  await user.click(screen.getByRole("button", { name: "The next page" }));
  expect(change).toHaveBeenLastCalledWith(2);
  expect(screen.getByRole("button", { name: "The next page" })).toHaveProperty("disabled", true);
  screen.getByRole("group", { name: "Page 2 of 2" }).focus();
  await user.keyboard("{ArrowLeft}");
  expect(change).toHaveBeenLastCalledWith(1);
  await user.keyboard("+");
  expect(screen.getAllByRole("status")[0].textContent).not.toBe("100%");
  await user.keyboard("0");
  expect(screen.getAllByRole("status")[0].textContent).toBe("100%");
});

it("answers one request, and says when that failed", async () => {
  const user = userEvent.setup();
  const answer = vi.fn().mockRejectedValueOnce(new Error("no")).mockResolvedValue(null);
  const list = [
    { id: "1", title: "Send mails", from: "Clerk" },
    { id: "2", title: "Delete files", command: "rm a" },
  ];
  render(<ApprovalsInbox requests={list} onAnswer={answer} />);
  await expectReadable();
  await user.click(screen.getByRole("button", { name: /Delete files/ }));
  expect(screen.getByText("rm a")).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Deny" }));
  expect(answer).toHaveBeenLastCalledWith(["2"], "deny");
  expect((await screen.findByRole("alert")).textContent).toContain("did not work");
  await user.click(screen.getByRole("button", { name: /Delete files/ }));
  await user.keyboard("{ArrowUp}{Enter}");
  await user.click(screen.getByRole("button", { name: "Allow" }));
  expect(answer).toHaveBeenLastCalledWith(["1"], "allow");
});

it("puts agents that need someone on top", async () => {
  const user = userEvent.setup();
  const [review, retry] = [vi.fn(), vi.fn()];
  render(
    <AgentFleet
      onReview={review}
      onRetry={retry}
      agents={[
        { id: "a", name: "Scout", state: "running", spend: 0.5 },
        { id: "b", name: "Clerk", state: "review", spend: 1 },
        { id: "c", name: "Pilot", state: "failed", detail: "No page" },
      ]}
    />,
  );
  await expectReadable();
  expect(
    screen
      .getAllByRole("region")
      .map((each) => each.getAttribute("aria-label"))
      .filter(Boolean),
  ).toEqual(expect.arrayContaining(["Needs a person", "Running"]));
  expect(screen.getByText("$1.50")).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Review: Clerk" }));
  await user.click(screen.getByRole("button", { name: "Try again: Pilot" }));
  expect(review).toHaveBeenCalledWith("b");
  expect(retry).toHaveBeenCalledWith("c");
});

it("goes from a number in a report to its source", async () => {
  const user = userEvent.setup();
  render(
    <ResearchReport
      title="Piers"
      plan={[{ text: "Read" }]}
      sources={[{ title: "Counts", href: "https://a.example" }, { title: "Letters" }]}
    >
      <p>
        North Pier <b>is best [2]</b>, as counted [1, 2, 7].
      </p>
    </ResearchReport>,
  );
  await expectReadable();
  expect(screen.getAllByRole("button", { name: /^Source \d/ })).toHaveLength(3);
  await user.click(screen.getAllByRole("button", { name: "Source 2: Letters" })[0]);
  await waitFor(() => expect(document.activeElement?.textContent).toContain("Letters"));
  expect(screen.getByRole("button", { name: /Sources/ }).getAttribute("aria-expanded")).toBe("true");
});

it("goes from a note to the moment it was said", async () => {
  const user = userEvent.setup();
  const [seek, tick] = [vi.fn(), vi.fn()];
  render(
    <MeetingNotes
      title="July"
      onSeek={seek}
      onActionChange={tick}
      summary={["Short"]}
      decisions={[{ text: "West Bay", at: 95 }]}
      actions={[{ id: "1", text: "Ask the crew" }]}
      transcript={[
        { id: "a", at: 4, text: "Hello" },
        { id: "b", at: 90, text: "West Bay it is" },
        { id: "c", at: 3725, text: "Bye" },
      ]}
    />,
  );
  await expectReadable();
  expect(screen.getByText("1:02:05")).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Go to 1:35: West Bay" }));
  expect(seek).toHaveBeenCalledWith(95);
  expect(document.activeElement?.textContent).toContain("West Bay it is");
  await user.click(screen.getByRole("checkbox", { name: "Ask the crew" }));
  expect(tick).toHaveBeenCalledWith("1", true);
});

it("saves how an agent works, and goes back to what is normal", async () => {
  const user = userEvent.setup();
  const save = vi.fn().mockRejectedValueOnce(new Error("no")).mockResolvedValue(null);
  render(
    <AgentSettings
      onSave={save}
      models={[{ label: "Large" }, { label: "Small" }]}
      tools={[
        { id: "web", name: "Web" },
        { id: "mail", name: "Mail" },
      ]}
      value={{ prompt: "Be kind.", tools: ["web"] }}
      defaults={{ prompt: "" }}
    />,
  );
  await expectReadable();
  const button = () => screen.getByRole("button", { name: "Save" });
  expect(button()).toHaveProperty("disabled", true);
  await user.type(screen.getByRole("textbox"), " Be short.");
  await user.click(button());
  expect(save).toHaveBeenLastCalledWith({
    model: "Large",
    temperature: 0.7,
    prompt: "Be kind. Be short.",
    tools: ["web"],
  });
  expect((await screen.findByRole("alert")).textContent).toContain("not saved");
  await user.click(button());
  await waitFor(() => expect(button()).toHaveProperty("disabled", true));
  await user.click(screen.getByRole("switch", { name: "Tools" }));
  await user.click(button());
  expect(save.mock.lastCall![0].tools).toEqual([]);
  await user.click(screen.getByRole("button", { name: "Reset" }));
  expect(screen.getByRole<HTMLTextAreaElement>("textbox").value).toBe("");
});

it("paints a mask with a finger, and with the keyboard alone", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(<InpaintBrush src="/a.jpg" alt="A pier" onValueChange={change} />);
  await expectReadable();
  const board = screen.getByRole("application", { name: "What should change: A pier" });
  board.getBoundingClientRect = () => ({
    left: 0,
    top: 0,
    width: 400,
    height: 300,
    right: 400,
    bottom: 300,
    x: 0,
    y: 0,
    toJSON: () => "",
  });
  fireEvent.pointerDown(board, { pointerId: 1, pointerType: "touch", clientX: 40, clientY: 30 });
  fireEvent.pointerMove(board, { pointerId: 1, pointerType: "touch", clientX: 80, clientY: 60 });
  fireEvent.pointerUp(board, { pointerId: 1, pointerType: "touch" });
  expect(change.mock.lastCall![0]).toEqual([
    {
      kind: "paint",
      size: 8,
      points: [
        [10, 7.5],
        [20, 15],
      ],
    },
  ]);
  expect(decodeURIComponent(change.mock.lastCall![1])).toContain('stroke="#fff" stroke-width="8"');
  act(() => board.focus());
  await user.keyboard("]e {ArrowRight}{Shift>}{ArrowDown}{/Shift} ");
  expect(change.mock.lastCall![0][1]).toMatchObject({ kind: "erase", size: 9 });
  expect(change.mock.lastCall![0][1].points).toHaveLength(3);
  await user.keyboard("{Control>}z{/Control}");
  expect(change.mock.lastCall![0]).toHaveLength(1);
  await user.click(screen.getByRole("button", { name: "Clear" }));
  expect(change).toHaveBeenLastCalledWith([], "");
});

it("chooses a style with the arrow keys", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(
    <StylePresets
      defaultValue="a"
      onValueChange={change}
      items={[
        { value: "a", name: "Photo" },
        { value: "b", name: "Ink", disabled: true },
        { value: "c", name: "Mist" },
      ]}
    />,
  );
  await expectReadable();
  await user.tab();
  expect(document.activeElement).toBe(screen.getByRole("radio", { name: "Photo" }));
  await user.keyboard("{ArrowRight}");
  expect(change).toHaveBeenLastCalledWith("c");
  expect(screen.getByRole("radio", { name: "Mist" })).toHaveProperty("checked", true);
});

it("adds a picture, weighs it, and takes one away", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  const add = vi
    .fn()
    .mockRejectedValueOnce(new Error("no"))
    .mockResolvedValue([{ id: "2", name: "Dusk", picture: "/b.jpg", weight: 0.5 }]);
  render(
    <ImageReferences
      max={2}
      onAdd={add}
      onValueChange={change}
      defaultValue={[{ id: "1", name: "Pier", picture: "/a.jpg", weight: 0.8 }]}
    />,
  );
  await expectReadable();
  const file = new File(["x"], "dusk.png", { type: "image/png" });
  await user.upload(screen.getByLabelText("Add a picture"), file);
  expect(await screen.findByText(/did not work/)).toBeTruthy();
  await user.upload(screen.getByLabelText("Add a picture"), file);
  await screen.findByText("Dusk");
  expect(screen.getByText("No more fit")).toBeTruthy();
  fireEvent.change(screen.getByRole("slider", { name: "Weight: Pier" }), { target: { value: "0.3" } });
  expect(change.mock.lastCall![0][0].weight).toBe(0.3);
  await user.click(screen.getByRole("button", { name: "Remove Pier" }));
  expect(change.mock.lastCall![0].map((each: { id: string }) => each.id)).toEqual(["2"]);
});

it("copies one value of a picture, or all of them", async () => {
  const user = userEvent.setup();
  render(<MediaDetails prompt="A pier" details={[{ label: "Seed", value: 12 }]} />);
  await expectReadable();
  await user.click(screen.getByRole("button", { name: "Copy seed" }));
  expect(await navigator.clipboard.readText()).toBe("12");
  await user.click(screen.getByRole("button", { name: "Copy all" }));
  expect(await navigator.clipboard.readText()).toBe("Prompt: A pier\nSeed: 12");
});

it("opens an order to what was in it", async () => {
  const user = userEvent.setup();
  render(
    <OrderHistory
      orders={[
        { id: "HB-1", date: "2026-06-10", state: "sent", total: 24, items: [{ name: "Mug", quantity: 2, price: 12 }] },
      ]}
    />,
  );
  await expectReadable();
  const row = screen.getByRole("button", { name: /HB-1.*Jun 10, 2026.*On its way.*\$24\.00/ });
  expect(row.getAttribute("aria-expanded")).toBe("false");
  row.focus();
  await user.keyboard("{Enter}");
  expect(row.getAttribute("aria-expanded")).toBe("true");
  expect(screen.getByRole("list", { name: "2 in HB-1" }).textContent).toContain("Mug");
});

it("moves something from the list to the cart", async () => {
  const user = userEvent.setup();
  const move = vi.fn().mockRejectedValueOnce(new Error("no")).mockResolvedValue(null);
  const change = vi.fn();
  render(
    <Wishlist
      onMoveToCart={move}
      onItemsChange={change}
      defaultItems={[
        { id: "1", name: "Coat", price: 140 },
        { id: "2", name: "Print", price: 32 },
      ]}
    />,
  );
  await expectReadable();
  await user.click(screen.getByRole("button", { name: "Move to cart: Coat" }));
  expect((await screen.findByRole("alert")).textContent).toContain("did not work");
  await user.click(screen.getByRole("button", { name: "Move to cart: Coat" }));
  await waitFor(() => expect(change.mock.lastCall![0]).toHaveLength(1));
  expect(document.activeElement).toBe(screen.getByRole("list", { name: "Wishlist" }));
  await user.click(screen.getByRole("button", { name: "Remove Print" }));
  expect(screen.getByText("Nothing saved yet")).toBeTruthy();
});

it("says what is missing, and then what it costs", async () => {
  const user = userEvent.setup();
  const [estimate, change] = [
    vi.fn(async () => [
      { id: "a", name: "Standard", price: 6.5, arrives: "June 17" },
      { id: "b", name: "Express", price: 0, arrives: "June 14" },
    ]),
    vi.fn(),
  ];
  render(
    <ShippingCalculator
      onEstimate={estimate}
      onValueChange={change}
      countries={[{ value: "NO", label: "Norway" }]}
      defaultDestination={{ country: "NO" }}
    />,
  );
  await expectReadable();
  await user.click(screen.getByRole("button", { name: "Show costs" }));
  expect(screen.getByText("Write the postal code too.")).toBeTruthy();
  expect(estimate).not.toHaveBeenCalled();
  await user.type(screen.getByRole("textbox", { name: "Postal code" }), "5003{Enter}");
  expect(estimate).toHaveBeenCalledWith({ country: "NO", postcode: "5003" });
  await waitFor(() =>
    expect(screen.getByText(/Standard to Norway/).textContent).toBe("Standard to Norway: $6.50. It arrives June 17."),
  );
  expect(change.mock.lastCall![0].id).toBe("a");
  await user.type(screen.getByRole("textbox", { name: "Postal code" }), "9");
  expect(change).toHaveBeenLastCalledWith(null);
});
