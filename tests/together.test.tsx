import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { CommentThread } from "@/components/ui/comment-thread";
import { CookieConsent } from "@/components/ui/cookie-consent";
import { InfoTip } from "@/components/ui/info-tip";
import { PresenceStack } from "@/components/ui/presence-stack";
import { ShareAccess } from "@/components/ui/share-access";
import { expectReadable } from "./setup";

const talk = [
  {
    id: "1",
    author: "Noor",
    time: "9:40",
    dateTime: "2027-05-04T09:40",
    text: "Earlier?",
    replies: [{ id: "2", author: "Sam", text: "Yes" }],
  },
];

it("adds a comment, and an answer under the right one", async () => {
  const user = userEvent.setup();
  const send = vi.fn();
  render(<CommentThread title="Pier" defaultComments={talk} onSend={send} />);
  await expectReadable();
  expect(screen.getByRole("region", { name: "Pier" })).toBeTruthy();
  await user.type(screen.getByRole("textbox", { name: "Write a comment" }), "I agree{Enter}");
  expect(send).toHaveBeenLastCalledWith("I agree", undefined);
  expect(screen.getAllByRole("article").map((each) => each.getAttribute("aria-label"))).toEqual(["Noor", "Sam", "You"]);
  const reply = screen.getByRole("button", { name: "Reply to Sam" });
  await user.click(reply);
  const field = screen.getByRole("textbox", { name: "Reply to Sam" });
  expect(document.activeElement).toBe(field);
  await user.keyboard("{Escape}");
  expect(document.activeElement).toBe(reply);
  await user.keyboard("{Enter}From 8{Enter}");
  expect(send).toHaveBeenLastCalledWith("From 8", "2");
  expect(screen.getAllByRole("article").map((each) => each.getAttribute("aria-label"))).toEqual([
    "Noor",
    "Sam",
    "You",
    "You",
  ]);
});

it("keeps the words when a comment could not be sent", async () => {
  const user = userEvent.setup();
  render(<CommentThread onSend={() => Promise.reject(new Error("No"))} />);
  const field = screen.getByRole<HTMLTextAreaElement>("textbox");
  await user.type(field, "Hello");
  await user.click(screen.getByRole("button", { name: "Send" }));
  expect(await screen.findByText("That did not work. Try again.")).toBeTruthy();
  expect(field.value).toBe("Hello");
  expect(screen.queryByRole("article")).toBeNull();
});

it("settles a thread, and opens it again", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(<CommentThread defaultComments={talk} onResolvedChange={change} />);
  await user.click(screen.getByRole("button", { name: "Resolve" }));
  expect(change).toHaveBeenLastCalledWith(true);
  expect(screen.getByRole("status").textContent).toBe("Resolved");
  expect(screen.queryByRole("button", { name: /Reply/ })).toBeNull();
  await user.click(screen.getByRole("button", { name: "Reopen" }));
  expect(change).toHaveBeenLastCalledWith(false);
});

const people = [
  { id: "1", name: "Noor", email: "noor@example.com", role: "edit", owner: true },
  { id: "2", name: "Sam", role: "view" },
];

it("invites someone with a role, and says what is wrong", async () => {
  const user = userEvent.setup();
  const invite = vi.fn();
  render(<ShareAccess title="Plan" defaultPeople={people} onInvite={invite} />);
  await expectReadable();
  const field = screen.getByRole("textbox", { name: "Invite by email" });
  await user.type(field, "ines{Enter}");
  expect(screen.getByText("That is not an email address.")).toBeTruthy();
  await user.type(field, "@example.com");
  await user.click(screen.getByRole("button", { name: "Role: Can view" }));
  await user.keyboard("{ArrowDown}{Enter}");
  await user.click(screen.getByRole("button", { name: "Invite" }));
  expect(invite).toHaveBeenLastCalledWith("ines@example.com", "comment");
  expect(screen.getByText("Invited ines@example.com")).toBeTruthy();
});

it("changes a role, takes someone out, and turns the link on", async () => {
  const user = userEvent.setup();
  const change = vi.fn(),
    link = vi.fn();
  render(
    <ShareAccess defaultPeople={people} link="https://example.com/a" onPeopleChange={change} onLinkRoleChange={link} />,
  );
  const list = within(screen.getByRole("list", { name: "People with access" }));
  expect(list.queryByRole("button", { name: /Role of Noor/ })).toBeNull();
  await user.click(list.getByRole("button", { name: "Role of Sam: Can view" }));
  expect(document.activeElement?.getAttribute("aria-checked")).toBe("true");
  await user.click(screen.getByRole("menuitemradio", { name: "Can edit" }));
  expect(change).toHaveBeenLastCalledWith([people[0], { ...people[1], role: "edit" }]);
  await user.click(list.getByRole("button", { name: /Role of Sam/ }));
  await user.click(screen.getByRole("menuitem", { name: "Remove" }));
  expect(change).toHaveBeenLastCalledWith([people[0]]);
  expect(screen.queryByText("https://example.com/a")).toBeNull();
  await user.click(screen.getByRole("switch", { name: /Anyone with the link/ }));
  expect(link).toHaveBeenLastCalledWith("view");
  await expectReadable();
  await user.click(screen.getByRole("switch", { name: /Anyone with the link/ }));
  expect(link).toHaveBeenLastCalledWith(null);
});

it("says who is here, and lists them", async () => {
  const user = userEvent.setup();
  render(
    <PresenceStack
      people={[
        { id: "1", name: "Sam", state: "viewing", place: "Routes" },
        { id: "2", name: "Noor", state: "editing", place: "Prices" },
      ]}
    />,
  );
  expect(screen.getByRole("status").textContent).toBe("Noor, editing Prices, and 1 more");
  await user.click(screen.getByRole("button", { name: "Who is here: 2" }));
  const list = within(screen.getByRole("dialog", { name: "Who is here" }));
  expect(list.getByText("Viewing Routes")).toBeTruthy();
  await expectReadable();
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("dialog")).toBeNull();
});

it("asks with nothing on, and answers with an object", async () => {
  const user = userEvent.setup();
  const choose = vi.fn();
  render(<CookieConsent onChoice={choose} />);
  await expectReadable();
  await user.click(screen.getByRole("button", { name: "Choose" }));
  const needed = screen.getByRole<HTMLInputElement>("switch", { name: /Needed/ });
  expect([needed.checked, needed.disabled]).toEqual([true, true]);
  const statistics = screen.getByRole<HTMLInputElement>("switch", { name: /Statistics/ });
  expect(statistics.checked).toBe(false);
  await user.click(statistics);
  await user.click(screen.getByRole("button", { name: "Save my choice" }));
  expect(choose).toHaveBeenLastCalledWith({ needed: true, statistics: true });
  expect(screen.queryByRole("region")).toBeNull();
  expect(screen.getByRole("status").textContent).toBe("Your choice was saved");
});

it("says yes or no to all of it, also in a dialog", async () => {
  const user = userEvent.setup();
  const choose = vi.fn();
  const { unmount } = render(<CookieConsent variant="dialog" onChoice={choose} />);
  await user.click(
    within(screen.getByRole("dialog", { name: "Cookies" })).getByRole("button", { name: "Only what is needed" }),
  );
  expect(choose).toHaveBeenLastCalledWith({ needed: true, statistics: false });
  unmount();
  render(<CookieConsent onChoice={choose} />);
  await user.click(screen.getByRole("button", { name: "Accept all" }));
  expect(choose).toHaveBeenLastCalledWith({ needed: true, statistics: true });
});

it("explains with a press", async () => {
  const user = userEvent.setup();
  render(
    <InfoTip title="Harbor fee" href="#fees">
      What the town asks.
    </InfoTip>,
  );
  await user.click(screen.getByRole("button", { name: "About Harbor fee" }));
  expect(screen.getByRole("dialog", { name: "Harbor fee" }).textContent).toContain("What the town asks.");
  expect(screen.getByRole("link", { name: "Read more" }).getAttribute("href")).toBe("#fees");
  await expectReadable();
});
