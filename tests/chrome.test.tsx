import { act, createEvent, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { AccountMenu } from "@/components/ui/account-menu";
import { BentoGrid, BentoTile } from "@/components/ui/bento-grid";
import { Button } from "@/components/ui/button";
import { DialogStack } from "@/components/ui/dialog-stack";
import { Frame } from "@/components/ui/frame";
import { ListGroup } from "@/components/ui/list-group";
import { Subnav } from "@/components/ui/subnav";
import { WorkspaceSwitcher } from "@/components/ui/workspace-switcher";
import { expectReadable } from "./setup";

/** The browser asks a dialog to close, as it does on Escape. */
const escape = () => {
  const dialog = screen.getByRole("dialog");
  fireEvent(dialog, createEvent("cancel", dialog, { cancelable: true }));
};

it("leads through the pages of one part, and says which one it is", async () => {
  const user = userEvent.setup();
  const { container } = render(
    <Subnav
      label="West Bay"
      sticky={56}
      items={[
        { label: "Overview", href: "#o" },
        { label: "Ferries", href: "#f", detail: 12, current: true },
        { label: "Later" },
      ]}
      end={<Button>Edit</Button>}
    />,
  );
  await expectReadable();
  const nav = screen.getByRole("navigation", { name: "West Bay" });
  expect(nav.style.top).toBe("56px");
  const now = within(nav).getByRole("link", { name: "Ferries 12" });
  expect(now.getAttribute("aria-current")).toBe("page");
  expect(within(nav).queryByRole("link", { name: "Later" })).toBeNull();
  const glider = container.querySelector<HTMLElement>("[data-glider]")!;
  await user.tab();
  expect(document.activeElement?.textContent).toBe("Overview");
  await user.hover(now);
  expect(glider.style.opacity).toBe("1");
  await user.unhover(now);
  fireEvent.pointerLeave(container.querySelector("ul")!);
  expect(glider.style.opacity).toBe("0");
});

it("opens who is signed in, goes through the rows, and signs out", async () => {
  const user = userEvent.setup();
  const [out, settings] = [vi.fn(), vi.fn()];
  render(
    <AccountMenu
      name="Amira Kato"
      detail="West Bay"
      status="away"
      items={[
        { label: "Profile", href: "#me" },
        { label: "Settings", onSelect: settings },
        { label: "Billing", disabled: true },
        { label: "Help", items: [{ label: "Guides", href: "#g" }] },
      ]}
      onSignOut={out}
    >
      <span>Theme</span>
    </AccountMenu>,
  );
  const button = screen.getByRole("button", { name: "Account: Amira Kato" });
  button.focus();
  await user.keyboard("{ArrowDown}");
  const panel = screen.getByRole("dialog", { name: "Account" });
  await expectReadable();
  expect(within(panel).getByText("Away")).toBeTruthy();
  expect(within(panel).getByRole("group", { name: "Help" })).toBeTruthy();
  await user.keyboard("{ArrowDown}");
  expect(document.activeElement).toBe(within(panel).getByRole("link", { name: "Profile" }));
  await user.keyboard("{ArrowDown}{ArrowDown}");
  // It steps over the one that is off.
  expect(document.activeElement).toBe(within(panel).getByRole("link", { name: "Guides" }));
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(document.activeElement).toBe(button);
  await user.click(button);
  await user.click(screen.getByRole("button", { name: "Settings" }));
  expect(settings).toHaveBeenCalledOnce();
  await user.click(button);
  await user.keyboard("{End}{Enter}");
  expect(out).toHaveBeenCalledOnce();
  await user.click(button);
  await user.click(document.body);
  expect(screen.queryByRole("dialog")).toBeNull();
});

it("goes to another workspace, by the keyboard and by a search", async () => {
  const user = userEvent.setup();
  const [change, create] = [vi.fn(), vi.fn()];
  const spaces = [
    { id: "west", name: "West Bay", hint: "24 people", plan: "Team" },
    { id: "north", name: "North Pier" },
    { id: "old", name: "Öld Harbor" },
    { id: "shut", name: "Shut", disabled: true },
  ];
  const { rerender } = render(<WorkspaceSwitcher workspaces={spaces} onValueChange={change} onCreate={create} />);
  const button = screen.getByRole("button", { name: "Workspace: West Bay" });
  button.focus();
  await user.keyboard("{ArrowDown}");
  await expectReadable();
  expect(screen.getByRole("option", { selected: true }).textContent).toContain("West Bay");
  await user.keyboard("{ArrowDown}{Enter}");
  expect(change).toHaveBeenLastCalledWith("north");
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Workspace: North Pier" }));
  rerender(<WorkspaceSwitcher searchable workspaces={spaces} onValueChange={change} onCreate={create} />);
  await user.click(button);
  await user.keyboard("old");
  expect(screen.getAllByRole("option")).toHaveLength(1);
  await expectReadable();
  await user.keyboard("{Enter}");
  expect(change).toHaveBeenLastCalledWith("old");
  await user.click(button);
  await user.keyboard("zzz");
  expect(screen.getByRole("status").textContent).toBe("Nothing fits that");
  await user.clear(screen.getByRole("combobox"));
  await user.click(screen.getByRole("option", { name: /Shut/ }));
  expect(change).toHaveBeenCalledTimes(2);
  await user.click(screen.getByRole("button", { name: "New workspace" }));
  expect(create).toHaveBeenCalledOnce();
});

it("frames a list, and lays tiles in a grid", async () => {
  render(
    <>
      <Frame title="Ferries" detail="2" level={2} aside={<Button>Add</Button>} footer="Changed today">
        <ListGroup label="Ferries" items={[{ label: "Aurora" }, { label: "Heron" }]} />
      </Frame>
      <BentoGrid columns={3}>
        <BentoTile columns={2} rows={2} title="Map" href="#map">
          Here
        </BentoTile>
        <BentoTile variant="tile" words="top" title="Harbors" description="Three" />
      </BentoGrid>
    </>,
  );
  await expectReadable();
  expect(screen.getByRole("heading", { level: 2, name: "Ferries" })).toBeTruthy();
  expect(screen.getByRole("link", { name: "Map" }).closest("[data-kazi]")?.className).toContain("col-span-2");
});

it("lays one dialog on another, and goes back to where people were", async () => {
  const user = userEvent.setup();
  const path = vi.fn();
  render(
    <DialogStack
      trigger={<Button>Crew</Button>}
      onPathChange={path}
      views={[
        {
          id: "crew",
          title: "Crew",
          content: ({ open }) => (
            <>
              <input aria-label="Find" />
              <button onClick={() => open("role")}>Jonas</button>
            </>
          ),
        },
        {
          id: "role",
          title: "Role",
          content: "Deck",
          actions: ({ close, back }) => (
            <>
              <button onClick={back}>Keep</button>
              <button onClick={close}>Save</button>
            </>
          ),
        },
      ]}
    />,
  );
  await user.click(screen.getByRole("button", { name: "Crew" }));
  expect(screen.getByRole("dialog", { name: "Crew" })).toBeTruthy();
  await user.type(screen.getByLabelText("Find"), "jo");
  await user.click(screen.getByRole("button", { name: "Jonas" }));
  expect(screen.getByRole("dialog", { name: "Role" })).toBeTruthy();
  await expectReadable();
  expect(path).toHaveBeenLastCalledWith(["crew", "role"]);
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Back: Crew" }));
  escape();
  expect(screen.getByRole("dialog", { name: "Crew" })).toBeTruthy();
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Jonas" }));
  expect(screen.getByLabelText<HTMLInputElement>("Find").value).toBe("jo");
  await user.click(screen.getByRole("button", { name: "Jonas" }));
  await user.click(screen.getByRole("button", { name: "Save" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  await act(() => new Promise((done) => setTimeout(done, 550)));
  await user.click(screen.getByRole("button", { name: "Crew" }));
  // The next time it starts with the first one again.
  expect(screen.getByRole("dialog", { name: "Crew" })).toBeTruthy();
  escape();
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
});
