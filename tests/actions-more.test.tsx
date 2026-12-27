import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { Button } from "@/components/ui/button";
import { ConfirmPopover } from "@/components/ui/confirm-popover";
import { RadialMenu } from "@/components/ui/radial-menu";
import { SelectionToolbar } from "@/components/ui/selection-toolbar";
import { ShortcutRecorder } from "@/components/ui/shortcut-recorder";
import { ThemeSwitch } from "@/components/ui/theme-switch";
import { expectReadable } from "./setup";

afterEach(() => {
  delete document.documentElement.dataset.theme;
  delete document.documentElement.dataset.themeChoice;
});
const page = () => document.documentElement.dataset.theme;

it("switches the theme of the page", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(<ThemeSwitch onValueChange={change} />);
  await expectReadable();
  await user.click(screen.getByRole("radio", { name: "Dark" }));
  expect(change).toHaveBeenLastCalledWith("dark");
  expect(page()).toBe("dark");
  expect(screen.getByRole("radio", { name: "Dark" }).getAttribute("aria-checked")).toBe("true");
  // The device of the test prefers light.
  await user.click(screen.getByRole("radio", { name: "System" }));
  expect(page()).toBe("light");
  expect(screen.getByRole("radio", { name: "System" }).getAttribute("aria-checked")).toBe("true");
});

it("hears of a theme that something else set, and can leave the page alone", async () => {
  const { unmount } = render(<ThemeSwitch system={false} />);
  expect(screen.getAllByRole("radio")).toHaveLength(2);
  await act(async () => void (document.documentElement.dataset.theme = "dark"));
  await waitFor(() => expect(screen.getByRole("radio", { name: "Dark" }).getAttribute("aria-checked")).toBe("true"));
  unmount();
  render(<ThemeSwitch apply={false} defaultValue="dark" />);
  await userEvent.click(screen.getByRole("radio", { name: "Light" }));
  expect(page()).toBe("dark");
  expect(screen.getByRole("radio", { name: "Light" }).getAttribute("aria-checked")).toBe("true");
});

it("records keys", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(
    <form aria-label="Keys">
      <ShortcutRecorder label="Search" name="search" defaultValue="Meta+K" onValueChange={change} />
    </form>,
  );
  await expectReadable();
  const field = screen.getByRole("button", { name: /^Search/ });
  await user.click(field);
  expect(field.textContent).toContain("Press the keys");
  // One letter on its own is not enough.
  await user.keyboard("j");
  expect(change).not.toHaveBeenCalled();
  expect(screen.getByText("Add Command, Control or Option to it.")).toBeTruthy();
  await user.keyboard("{Control>}{Shift>}p{/Shift}{/Control}");
  expect(change).toHaveBeenLastCalledWith("Ctrl+Shift+P");
  expect(new FormData(screen.getByRole<HTMLFormElement>("form")).get("search")).toBe("Ctrl+Shift+P");
  await user.click(screen.getByRole("button", { name: "Back to how it was" }));
  expect(change).toHaveBeenLastCalledWith("Meta+K");
  await user.click(screen.getByRole("button", { name: "Take the keys away" }));
  expect(change).toHaveBeenLastCalledWith(null);
});

it("starts and stops recording with the keyboard", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(
    <>
      <ShortcutRecorder label="Next" allowPlain onValueChange={change} />
      <button>After</button>
    </>,
  );
  await user.tab();
  await user.keyboard("{Enter}");
  await user.keyboard("{Escape}");
  expect(screen.getByRole("button", { name: /^Next/ }).textContent).toContain("Press to set");
  await user.keyboard("{Enter}");
  await user.keyboard(" ");
  expect(change).toHaveBeenLastCalledWith("Space");
  await user.keyboard("{Enter}");
  await user.keyboard("{Backspace}");
  expect(change).toHaveBeenLastCalledWith(null);
  await user.keyboard("{Enter}");
  await user.tab();
  expect(document.activeElement?.textContent).toBe("After");
});

const around = (go = vi.fn()) => ({
  go,
  items: ["Add", "Save", "Share", "Remove"].map((label) => ({
    label,
    onSelect: () => go(label),
    disabled: label === "Share",
  })),
});

it("opens a circle by mouse, and a list by keyboard", async () => {
  const user = userEvent.setup();
  const { go, items } = around();
  render(<RadialMenu label="Pier" items={items} />);
  const button = screen.getByRole("button", { name: "Pier" });
  await user.click(button);
  await expectReadable();
  const circle = screen.getByRole("menu", { name: "Pier" });
  expect(document.activeElement?.textContent).toBe("1");
  await user.keyboard("{ArrowRight}");
  expect(document.activeElement?.getAttribute("aria-label")).toBe("Save");
  // What is off is passed over.
  await user.keyboard("{ArrowRight}{Enter}");
  expect(go).toHaveBeenLastCalledWith("Remove");
  expect(circle.isConnected).toBe(false);
  expect(document.activeElement).toBe(button);

  await user.keyboard("{Enter}");
  expect(screen.getByRole("menu").textContent).toContain("Share");
  await user.keyboard("3");
  expect(go).toHaveBeenCalledTimes(1);
  await user.keyboard("2");
  expect(go).toHaveBeenLastCalledWith("Save");
  await user.click(button);
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("menu")).toBeNull();
  expect(document.activeElement).toBe(button);
});

it("opens with keys from anywhere, and closes on a press outside", async () => {
  const { items } = around();
  render(
    <>
      <RadialMenu label="Map" layout="circle" shortcut="Alt+Q" items={items} />
      <p>Water</p>
    </>,
  );
  fireEvent.keyDown(document.body, { key: "œ", code: "KeyQ", altKey: true });
  expect(screen.getByRole("menu", { name: "Map" })).toBeTruthy();
  fireEvent.pointerDown(screen.getByText("Water"));
  expect(screen.queryByRole("menu")).toBeNull();
});

it("shows a bar for what is selected", async () => {
  const user = userEvent.setup();
  const clear = vi.fn(),
    move = vi.fn();
  const bar = (count: number) => (
    <SelectionToolbar
      count={count}
      onClear={clear}
      actions={[
        { label: "Move", onPress: move },
        { label: "Lock", disabled: true },
      ]}
    />
  );
  const { rerender } = render(bar(0));
  expect(screen.getByRole("toolbar", { hidden: true }).hasAttribute("inert")).toBe(true);
  expect(screen.getByRole("status").textContent).toBe("");
  rerender(bar(1200));
  await expectReadable();
  expect(screen.getByRole("status").textContent).toBe("1,200 selected");
  await user.click(screen.getByRole("button", { name: "Move" }));
  expect(move).toHaveBeenCalledOnce();
  await user.keyboard("{Escape}");
  await user.click(screen.getByRole("button", { name: "Clear the selection" }));
  expect(clear).toHaveBeenCalledTimes(2);
});

it("asks before it acts", async () => {
  const user = userEvent.setup();
  const confirm = vi.fn();
  render(
    <ConfirmPopover title="Remove this trip?" confirmLabel="Yes, remove" danger onConfirm={confirm}>
      <Button>Remove</Button>
    </ConfirmPopover>,
  );
  const button = screen.getByRole("button", { name: "Remove" });
  await user.click(button);
  await expectReadable();
  await user.click(screen.getByRole("button", { name: "Cancel" }));
  expect(confirm).not.toHaveBeenCalled();
  expect(document.activeElement).toBe(button);
  await user.keyboard("{Enter}");
  await user.keyboard("{Escape}");
  expect(button.getAttribute("aria-expanded")).toBe("false");
  await user.click(button);
  await user.click(screen.getByRole("button", { name: "Yes, remove" }));
  expect(confirm).toHaveBeenCalledOnce();
  expect(button.getAttribute("aria-expanded")).toBe("false");
});

it("waits for the answer, and says when it failed", async () => {
  const user = userEvent.setup();
  let finish: (fine: boolean) => void = () => {};
  render(
    <ConfirmPopover
      title="Send it?"
      confirmLabel="Send"
      onConfirm={() => new Promise((done, fail) => void (finish = (fine) => (fine ? done(1) : fail())))}
    >
      <Button>Open</Button>
    </ConfirmPopover>,
  );
  await user.click(screen.getByRole("button", { name: "Open" }));
  const panel = within(screen.getByRole("dialog"));
  await user.click(panel.getByRole("button", { name: "Send" }));
  await act(async () => finish(false));
  expect(panel.getByRole("status").textContent).toBe("That did not work. Try again.");
  await user.click(panel.getByRole("button", { name: "Send" }));
  await act(async () => finish(true));
  expect(screen.getByRole("button", { name: "Open" }).getAttribute("aria-expanded")).toBe("false");
});
