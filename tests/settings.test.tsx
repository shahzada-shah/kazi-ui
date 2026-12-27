import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { ActivityFeed } from "@/components/ui/activity-feed";
import { ApiKeyManager } from "@/components/ui/api-key-manager";
import { Button } from "@/components/ui/button";
import { EnvironmentVariables } from "@/components/ui/environment-variables";
import { FeedbackBoard } from "@/components/ui/feedback-board";
import { HelpPanel } from "@/components/ui/help-panel";
import { ImportWizard } from "@/components/ui/import-wizard";
import { NotificationPreferences } from "@/components/ui/notification-preferences";
import { PageHeader } from "@/components/ui/page-header";
import { PermissionsMatrix } from "@/components/ui/permissions-matrix";
import { TwoFactorSetup } from "@/components/ui/two-factor-setup";
import { Webhooks } from "@/components/ui/webhooks";
import { readCsv } from "@/components/ui/parts/csv";
import { expectReadable } from "./setup";

it("says where a page is, and what there is to do", async () => {
  render(
    <PageHeader
      title="North pier"
      description="Boats at this pier."
      breadcrumb={[{ label: "Piers", href: "#piers" }, { label: "North pier" }]}
      actions={<Button>Add a boat</Button>}
      tabs={[{ label: "Boats", count: 12 }, { label: "People" }]}
    />,
  );
  await expectReadable();
  expect(screen.getByRole("heading", { level: 1, name: "North pier" })).toBeTruthy();
  expect(screen.getByRole("link", { name: "Piers" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Add a boat" })).toBeTruthy();
});

it("sorts what happened by day, and shows one kind", async () => {
  const user = userEvent.setup();
  render(
    <ActivityFeed
      types={{ boat: "Boats", ticket: "Tickets" }}
      items={[
        {
          id: "1",
          who: "Ines",
          text: "moved a boat",
          type: "boat",
          date: "2026-12-26T16:20:00",
          detail: "It was at 21:40.",
        },
        { id: "2", who: "Sam", text: "gave back a ticket", type: "ticket", date: "2026-12-24T09:05:00" },
      ]}
    />,
  );
  await expectReadable();
  await user.click(screen.getByRole("button", { name: "More: Ines moved a boat" }));
  expect(screen.getByRole("button", { name: "More: Ines moved a boat" }).getAttribute("aria-expanded")).toBe("true");
  await user.click(screen.getByRole("button", { name: /^Show/ }));
  await user.click(await screen.findByText("Tickets"));
  expect(screen.queryByText("moved a boat")).toBeNull();
  expect(screen.getByText("gave back a ticket")).toBeTruthy();
});

it("shows a new key once, and asks before it revokes one", async () => {
  const user = userEvent.setup();
  const revoke = vi.fn();
  render(
    <ApiKeyManager
      keys={[{ id: "1", name: "Ticket machine", masked: "kz_…3f9a", created: "2026-08-02T09:00:00Z" }]}
      onCreate={async () => "kz_live_new"}
      onRevoke={revoke}
    />,
  );
  await expectReadable();
  await user.click(screen.getByRole("button", { name: "Create a key" }));
  await user.type(screen.getByRole("textbox", { name: "Name" }), "Night boat{Enter}");
  expect(await screen.findByText("kz_live_new")).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Done" }));
  expect(screen.queryByText("kz_live_new")).toBeNull();
  await user.click(screen.getByRole("button", { name: "Revoke Ticket machine" }));
  expect(revoke).not.toHaveBeenCalled();
  await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Revoke" }));
  expect(revoke).toHaveBeenCalledWith("1");
});

it("hides a value until someone asks, and refuses a name twice", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(
    <EnvironmentVariables defaultVariables={[{ key: "TICKET_KEY", value: "secret-1" }]} onVariablesChange={change} />,
  );
  await expectReadable();
  expect(screen.queryByText("secret-1")).toBeNull();
  await user.click(screen.getByRole("button", { name: "Show TICKET_KEY" }));
  expect(screen.getByText("secret-1")).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Add" }));
  await user.type(screen.getByRole("textbox", { name: "Name" }), "TICKET_KEY");
  await user.type(screen.getByLabelText("Value"), "x");
  await user.click(screen.getByRole("button", { name: "Save" }));
  expect(change).not.toHaveBeenCalled();
  await user.type(screen.getByRole("textbox", { name: "Name" }), "_2");
  await user.click(screen.getByRole("button", { name: "Save" }));
  expect(change.mock.calls[0][0]).toHaveLength(2);
});

it("opens an address, and switches it off", async () => {
  const user = userEvent.setup();
  const off = vi.fn();
  render(
    <Webhooks
      endpoints={[
        {
          id: "1",
          url: "https://example.com/a",
          events: ["ticket.sold"],
          status: "failing",
          deliveries: [{ id: "a", event: "ticket.sold", code: 503, ms: 84, date: "2026-12-26T16:20:00Z" }],
        },
      ]}
      onPausedChange={off}
    />,
  );
  await expectReadable();
  await user.click(screen.getByRole("button", { name: /example\.com/ }));
  expect(
    within(screen.getByRole("list", { name: "Sent to https://example.com/a" })).getByText("Failed,", { exact: false }),
  ).toBeTruthy();
  await user.click(screen.getByRole("switch", { name: "Tell https://example.com/a" }));
  expect(off).toHaveBeenCalledWith(["1"]);
});

it("keeps how people want to hear of things", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(
    <NotificationPreferences
      channels={[
        { id: "mail", label: "Email" },
        { id: "text", label: "Text" },
      ]}
      events={[
        { id: "late", label: "A boat is late" },
        { id: "receipt", label: "Receipts", always: ["mail"], never: ["text"] },
      ]}
      defaultValue={{ late: ["mail"] }}
      onValueChange={change}
    />,
  );
  await expectReadable();
  const all = screen.getAllByRole("switch");
  await user.click(all.find((each) => /late.*text/i.test(each.getAttribute("aria-label") ?? ""))!);
  expect(change.mock.calls[0][0].late).toEqual(["mail", "text"]);
  expect(screen.queryAllByRole("switch", { name: /Receipts.*Text/i })).toHaveLength(0);
});

it("gives a role one thing more with the keyboard, and saves it", async () => {
  const user = userEvent.setup();
  const save = vi.fn();
  render(
    <PermissionsMatrix
      roles={[
        { id: "owner", label: "Owner", locked: true },
        { id: "crew", label: "Crew" },
      ]}
      permissions={[
        { id: "see", label: "See" },
        { id: "move", label: "Move" },
      ]}
      value={{ crew: ["see"] }}
      onSave={save}
    />,
  );
  await expectReadable();
  const boxes = screen.getAllByRole("checkbox", { name: /^Crew/ });
  act(() => boxes[1].focus());
  await user.keyboard(" ");
  await user.click(screen.getByRole("button", { name: "Save" }));
  expect(save.mock.calls[0][0].crew).toEqual(["see", "move"]);
});

it("reads cells with quotes, commas and line breaks", () => {
  expect(readCsv('a,b\n"one, two","say ""hi"""\n"x\ny",2')).toEqual([
    ["a", "b"],
    ["one, two", 'say "hi"'],
    ["x\ny", "2"],
  ]);
  expect(readCsv("a;b\r\n1;2")).toEqual([
    ["a", "b"],
    ["1", "2"],
  ]);
});

it("brings in what is fine, and leaves out what is not", async () => {
  const user = userEvent.setup();
  const bring = vi.fn();
  const { container } = render(
    <ImportWizard
      columns={[
        { id: "name", label: "Name", required: true },
        {
          id: "seats",
          label: "Seats",
          required: true,
          check: (value) => (Number(value) > 0 ? undefined : "It is not a number."),
        },
      ]}
      onImport={bring}
    />,
  );
  await expectReadable();
  await user.upload(
    container.querySelector("input[type=file]") as HTMLInputElement,
    new File(["Name,Seats\nAurora,120\nMarta,many"], "boats.csv", { type: "text/csv" }),
  );
  await user.click(await screen.findByRole("button", { name: "Go on" }));
  expect(screen.getByText("It is not a number.")).toBeTruthy();
  await expectReadable();
  await user.click(screen.getByRole("button", { name: /Leave out 1/ }));
  await user.click(screen.getByRole("button", { name: /^Import/ }));
  expect(bring).toHaveBeenCalledWith([{ name: "Aurora", seats: "120" }]);
});

it("turns on a second step once the code is right", async () => {
  const user = userEvent.setup();
  const done = vi.fn();
  render(
    <TwoFactorSetup
      address="otpauth://totp/x?secret=ABC"
      manualKey="ABCDEFGH"
      backupCodes={["1111-2222"]}
      onVerify={async (code) => code === "123456"}
      onDone={done}
    />,
  );
  await expectReadable();
  const code = () => screen.getAllByRole("textbox")[0];
  await user.click(code());
  await user.keyboard("111111");
  expect(await screen.findByText(/not the right code/)).toBeTruthy();
  await user.click(code());
  await user.keyboard("123456");
  expect(await screen.findByText("1111-2222")).toBeTruthy();
  await user.click(screen.getByRole("checkbox", { name: "I have kept them" }));
  await user.click(screen.getByRole("button", { name: "Finish" }));
  expect(done).toHaveBeenCalled();
});

it("finds help, reads it, and writes when there is none", async () => {
  const user = userEvent.setup();
  const start = vi.fn().mockRejectedValueOnce(new Error("no")).mockResolvedValue(undefined);
  render(
    <HelpPanel
      articles={[
        { id: "late", title: "My boat is late", body: "Take the next one." },
        { id: "bike", title: "Taking a bicycle", body: "It needs a ticket." },
      ]}
      onStart={start}
    />,
  );
  await user.click(screen.getByRole("button", { name: "Help" }));
  await user.type(screen.getByRole("searchbox"), "bicy");
  await user.click(screen.getByRole("button", { name: /Taking a bicycle/ }));
  expect(screen.getByRole("article", { name: "Taking a bicycle" })).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Back" }));
  await user.click(screen.getByRole("button", { name: "Write to us" }));
  await user.type(screen.getByRole("textbox", { name: "What do you need?" }), "A bag");
  await user.click(screen.getByRole("button", { name: "Send" }));
  await waitFor(() => expect(screen.getByRole<HTMLTextAreaElement>("textbox").value).toBe("A bag"));
  await user.click(screen.getByRole("button", { name: "Send" }));
  expect(await screen.findByText(/We write back/)).toBeTruthy();
  await expectReadable();
});

it("counts one vote, and takes a wish", async () => {
  const user = userEvent.setup();
  const votes = vi.fn();
  const ask = vi.fn();
  render(
    <FeedbackBoard
      requests={[
        { id: "1", title: "Watch", votes: 5 },
        { id: "2", title: "Night boat", votes: 9 },
      ]}
      onVotedChange={votes}
      onSubmit={ask}
    />,
  );
  await expectReadable();
  const vote = screen.getByRole("button", { name: /Vote for Watch/ });
  await user.click(vote);
  expect(vote.textContent).toContain("6");
  await user.click(vote);
  expect(votes.mock.calls.map(([ids]) => ids)).toEqual([["1"], []]);
  await user.click(screen.getByRole("button", { name: "Ask for something" }));
  await user.type(screen.getByRole("textbox", { name: "What would help you?" }), "A quiet room");
  fireEvent.submit(screen.getByRole("textbox", { name: "What would help you?" }).closest("form")!);
  await waitFor(() => expect(ask.mock.calls[0][0].title).toBe("A quiet room"));
});
