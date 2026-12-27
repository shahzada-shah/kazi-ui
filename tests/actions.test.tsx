import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { BackToTop } from "@/components/ui/back-to-top";
import { Button } from "@/components/ui/button";
import { CommandPalette } from "@/components/ui/command-palette";
import { InlineEdit } from "@/components/ui/inline-edit";
import { Menubar } from "@/components/ui/menubar";
import { SlideToConfirm } from "@/components/ui/slide-to-confirm";
import { Toolbar, ToolbarSeparator } from "@/components/ui/toolbar";
import { expectReadable } from "./setup";

const touch = (user: ReturnType<typeof userEvent.setup>, target: Element) =>
  user.pointer([
    { keys: "[TouchA>]", target },
    { keys: "[/TouchA]", target },
  ]);
const press = (target: Element, x: number) => {
  fireEvent.pointerDown(target, { button: 0, clientX: 0, pointerId: 1 });
  fireEvent.pointerMove(target, { clientX: x, pointerId: 1 });
  fireEvent.pointerUp(target, { clientX: x, pointerId: 1 });
};

describe("Command Palette", () => {
  const items = [
    {
      heading: "Go to",
      items: [{ label: "Boats", keys: "⌘B" }, { label: "Old", disabled: "Closed for winter" }, { label: "Times" }],
    },
    { heading: "Do", items: [{ label: "New trip" }] },
  ];
  it("opens with its keys, searches and runs with Enter", async () => {
    const user = userEvent.setup();
    const run = vi.fn();
    render(<CommandPalette items={items} onAction={run} trigger={<Button>Commands</Button>} />);
    screen.getByRole("button", { name: "Commands" }).focus();
    await user.keyboard("{Meta>}k{/Meta}");
    const field = await screen.findByRole("combobox");
    await waitFor(() => expect(document.activeElement).toBe(field));
    const current = () => document.getElementById(field.getAttribute("aria-activedescendant")!)?.textContent;
    expect(current()).toContain("Boats");
    await user.keyboard("{ArrowDown}{Enter}");
    // It can be read, not run.
    expect(current()).toBe("OldClosed for winter");
    expect(run).not.toHaveBeenCalled();
    await user.keyboard("{ArrowDown}");
    expect(current()).toBe("Times");
    await user.keyboard("{ArrowDown}");
    expect(current()).toBe("New trip");
    await expectReadable();
    await user.keyboard("tim");
    expect(screen.getAllByRole("option")).toHaveLength(1);
    await user.keyboard("{Enter}");
    expect(run).toHaveBeenCalledWith("Times");
    await waitFor(() => expect(screen.queryByRole("combobox")).toBeNull());
  });
  it("opens and runs with a finger, and says when nothing fits", async () => {
    const user = userEvent.setup();
    const run = vi.fn();
    render(<CommandPalette items={items} onAction={run} trigger={<Button>Commands</Button>} />);
    await touch(user, screen.getByRole("button", { name: "Commands" }));
    await user.type(await screen.findByRole("combobox"), "zzz");
    expect(screen.getByText("Nothing fits that")).toBeTruthy();
    await user.clear(screen.getByRole("combobox"));
    await touch(user, screen.getByRole("option", { name: /Old/ }));
    expect(run).not.toHaveBeenCalled();
    await touch(user, screen.getByRole("option", { name: "New trip" }));
    expect(run).toHaveBeenCalledWith("New trip");
  });
});

describe("Toolbar", () => {
  it("takes one stop, and goes on with the arrow keys", async () => {
    const user = userEvent.setup();
    const act = vi.fn();
    render(
      <>
        <Toolbar label="Text">
          <Button onClick={act}>One</Button>
          <ToolbarSeparator />
          <Button disabled>Two</Button>
          <Button>Three</Button>
        </Toolbar>
        <Button>After</Button>
      </>,
    );
    const [one, three, after] = ["One", "Three", "After"].map((name) => screen.getByRole("button", { name }));
    await user.tab();
    expect(document.activeElement).toBe(one);
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(three);
    await user.tab();
    expect(document.activeElement).toBe(after);
    await user.tab({ shift: true });
    expect(document.activeElement).toBe(three);
    await user.keyboard("{Home}{Enter}");
    await touch(user, one);
    await user.click(one);
    expect(act).toHaveBeenCalledTimes(3);
    await expectReadable();
  });
  it("goes up and down when it stands", async () => {
    const user = userEvent.setup();
    render(
      <Toolbar vertical>
        <Button>One</Button>
        <Button>Two</Button>
      </Toolbar>,
    );
    await user.tab();
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement?.textContent).toBe("One");
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement?.textContent).toContain("Two");
    expect(screen.getByRole("toolbar").getAttribute("aria-orientation")).toBe("vertical");
  });
});

describe("Menubar", () => {
  const save = vi.fn();
  const menus = [
    {
      label: "File",
      items: [
        { label: "New" },
        "line" as const,
        { label: "Save", keys: "⌘S", onSelect: save },
        { label: "Print", disabled: true },
      ],
    },
    { label: "Edit", items: [{ label: "Undo" }] },
  ];
  it("goes across the menus and into them with the keyboard", async () => {
    const user = userEvent.setup();
    render(<Menubar menus={menus} />);
    await user.tab();
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement?.textContent).toBe("Edit");
    await user.keyboard("{ArrowRight}{ArrowDown}");
    await waitFor(() => expect(document.activeElement?.textContent).toBe("New"));
    await expectReadable();
    await user.keyboard("{ArrowRight}");
    await waitFor(() => expect(document.activeElement?.textContent).toBe("Undo"));
    await user.keyboard("{ArrowLeft}");
    await waitFor(() => expect(document.activeElement?.textContent).toBe("New"));
    await user.keyboard("sa{Enter}");
    expect(save).toHaveBeenCalledOnce();
    expect(screen.queryByRole("menu")).toBeNull();
    expect(document.activeElement?.textContent).toBe("File");
  });
  it("opens with a click and with a finger, and closes with Escape", async () => {
    const user = userEvent.setup();
    render(<Menubar menus={menus} />);
    await user.click(screen.getByRole("menuitem", { name: "File" }));
    expect(screen.getByRole("menu", { name: "File" })).toBeTruthy();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).toBeNull();
    await touch(user, screen.getByRole("menuitem", { name: "Edit" }));
    expect(screen.getByRole("menuitem", { name: "Undo" })).toBeTruthy();
  });
});

describe("Slide to Confirm", () => {
  const wide = () => {
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(208);
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(40);
  };
  it("needs a slide to the end", async () => {
    wide();
    const confirm = vi.fn();
    render(<SlideToConfirm label="Slide to pay" onConfirm={confirm} />);
    const handle = screen.getByRole("button", { name: "Slide to pay" });
    press(handle, 90);
    expect(confirm).not.toHaveBeenCalled();
    await act(async () => press(handle, 170));
    expect(confirm).toHaveBeenCalledOnce();
    expect(screen.getByRole("status").textContent).toBe("Confirmed");
    vi.restoreAllMocks();
  });
  it("works with Enter and with the button, and goes back when it fails", async () => {
    const user = userEvent.setup();
    const confirm = vi.fn().mockRejectedValueOnce(new Error()).mockResolvedValue(undefined);
    render(<SlideToConfirm onConfirm={confirm} />);
    await user.tab();
    await user.keyboard("{Enter}");
    await waitFor(() => expect(confirm).toHaveBeenCalledOnce());
    await expectReadable();
    await touch(user, await screen.findByRole("button", { name: "Confirm without sliding" }));
    await waitFor(() => expect(screen.getByRole("status").textContent).toBe("Confirmed"));
  });
});

describe("Back to Top", () => {
  it("comes after a while, goes up, and hands the keyboard to the start", async () => {
    const user = userEvent.setup();
    const box = { current: null as HTMLDivElement | null };
    render(
      <>
        <div ref={box} data-testid="box" />
        <BackToTop target={box} after={100} motion="none" />
      </>,
    );
    const area = screen.getByTestId("box");
    area.scrollTo = vi.fn() as never;
    const button = screen.getByRole("button", { name: "Back to top", hidden: true });
    expect(button.parentElement?.closest("[inert]")).toBeTruthy();
    area.scrollTop = 300;
    fireEvent.scroll(area);
    expect(button.closest("[inert]")).toBeNull();
    await user.click(button);
    expect(area.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "instant" });
    expect(document.activeElement).toBe(area);
    await touch(user, button);
    button.focus();
    await user.keyboard("{Enter}");
    expect(area.scrollTo).toHaveBeenCalledTimes(3);
    await expectReadable();
  });
});

describe("Inline Edit", () => {
  it("saves with Enter and on leaving, and Escape brings the old words back", async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    render(<InlineEdit label="Name" defaultValue="Harbor" onValueChange={change} name="trip" />);
    await user.tab();
    await user.keyboard("{Enter}");
    await user.clear(screen.getByRole("textbox", { name: "Name" }));
    await user.keyboard("Coast{Enter}");
    expect(change).toHaveBeenLastCalledWith("Coast");
    expect(screen.getByRole("status").textContent).toBe("Saved: Coast");
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("button")));
    await user.keyboard("{Enter}xyz{Escape}");
    expect(screen.getByRole("button", { name: "Name: Coast. Edit" })).toBeTruthy();
    await touch(user, screen.getByRole("button"));
    await user.keyboard("Bay");
    await user.tab();
    expect(change).toHaveBeenLastCalledWith("Bay");
    expect(document.querySelector<HTMLInputElement>("[name=trip]")?.value).toBe("Bay");
    await expectReadable();
  });
  it("says what is wrong and stays open", async () => {
    const user = userEvent.setup();
    render(
      <InlineEdit label="Name" defaultValue="Harbor" check={(value) => (value ? undefined : "It needs a name.")} />,
    );
    await user.click(screen.getByRole("button"));
    await user.clear(screen.getByRole("textbox"));
    await user.keyboard("{Enter}");
    expect(screen.getByRole("alert").textContent).toBe("It needs a name.");
    expect(screen.getByRole("textbox").getAttribute("aria-invalid")).toBe("true");
  });
});
