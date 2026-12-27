import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Dialog as FreeDialog } from "@/components/ui/dialog";
import type { Input as FreeInput } from "@/components/ui/input";
import type { Progress as FreeProgress } from "@/components/ui/progress";
import type { Tabs as FreeTabs } from "@/components/ui/tabs";
import type { closeToast as FreeClose, toast as FreeToast, Toaster as FreeToaster } from "@/components/ui/toast";
import { expectReadable } from "../setup";

export const escape = () => fireEvent(screen.getByRole("dialog"), new Event("cancel", { cancelable: true }));

/** What these components do, wherever they are used. */
export const basicsSuite = (
  name: string,
  {
    Dialog,
    Input,
    Progress,
    Tabs,
    Toaster,
    toast,
    closeToast,
  }: {
    Dialog: typeof FreeDialog;
    Input: typeof FreeInput;
    Progress: typeof FreeProgress;
    Tabs: typeof FreeTabs;
    Toaster: typeof FreeToaster;
    toast: typeof FreeToast;
    closeToast: typeof FreeClose;
  },
) => {
  describe(`${name}: Input`, () => {
    it("has its label, hint and error read out", async () => {
      const { rerender } = render(<Input label="Email" hint="We never share it" />);
      const input = screen.getByRole("textbox", { name: "Email" });
      expect(document.getElementById(input.getAttribute("aria-describedby")!)?.textContent).toContain(
        "We never share it",
      );
      await expectReadable();
      rerender(<Input label="Email" error="Not an address" />);
      expect(input.getAttribute("aria-invalid")).toBe("true");
      expect(document.getElementById(input.getAttribute("aria-describedby")!)?.textContent).toContain("Not an address");
      await expectReadable();
    });

    it("clears, shows a password, and follows a form", async () => {
      const user = userEvent.setup();
      const change = vi.fn();
      const { container } = render(
        <form>
          <Input label="Find" name="find" clearable defaultValue="boat" onValueChange={change} />
          <Input label="Password" type="password" name="secret" />
        </form>,
      );
      const form = container.querySelector("form")!;
      const find = screen.getByRole("textbox", { name: "Find" }) as HTMLInputElement;
      await user.type(find, "s");
      expect(new FormData(form).get("find")).toBe("boats");
      await user.click(screen.getByRole("button", { name: "Clear" }));
      expect(change).toHaveBeenLastCalledWith("");
      expect(document.activeElement).toBe(find);
      act(() => form.reset());
      await waitFor(() => expect(find.value).toBe("boat"));
      const secret = screen.getByLabelText("Password") as HTMLInputElement;
      await user.click(screen.getByRole("button", { name: "Show the password" }));
      expect(secret.type).toBe("text");
    });
  });

  describe(`${name}: Tabs`, () => {
    const items = [
      { label: "One", content: "First" },
      { label: "Off", content: "Never", disabled: true },
      { label: "Two", content: "Second" },
    ];

    it("moves with the arrows, past one that is off", async () => {
      const user = userEvent.setup();
      const change = vi.fn();
      render(<Tabs label="Parts" items={items} onValueChange={change} />);
      await expectReadable();
      await user.tab();
      expect(document.activeElement).toBe(screen.getByRole("tab", { name: "One" }));
      await user.keyboard("{ArrowRight}");
      expect(change).toHaveBeenCalledExactlyOnceWith("Two");
      expect(screen.getByRole("tab", { name: "Two" }).getAttribute("aria-selected")).toBe("true");
      expect(screen.getByRole("tabpanel").textContent).toContain("Second");
      await user.keyboard("{Home}");
      expect(screen.getByRole("tabpanel").textContent).toContain("First");
    });

    it("waits for Enter when asked to", async () => {
      const user = userEvent.setup();
      const change = vi.fn();
      render(<Tabs label="Parts" manual items={items} onValueChange={change} />);
      await user.tab();
      await user.keyboard("{ArrowRight}");
      expect(change).not.toHaveBeenCalled();
      await user.keyboard("{Enter}");
      expect(change).toHaveBeenCalledExactlyOnceWith("Two");
    });
  });

  describe(`${name}: Dialog`, () => {
    it("opens from its button and closes with Escape or the cross", async () => {
      const user = userEvent.setup();
      const change = vi.fn();
      render(
        <Dialog trigger={<button>Open</button>} title="Invite" description="They can read it" onOpenChange={change}>
          <input aria-label="Email" />
        </Dialog>,
      );
      await user.click(screen.getByRole("button", { name: "Open" }));
      expect(change).toHaveBeenLastCalledWith(true);
      expect(screen.getByRole("dialog", { name: "Invite" })).toBeTruthy();
      await expectReadable();
      escape();
      expect(change).toHaveBeenLastCalledWith(false);
      await user.click(screen.getByRole("button", { name: "Open" }));
      await user.click(screen.getByRole("button", { name: "Close" }));
      expect(change).toHaveBeenLastCalledWith(false);
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    });

    it("needs an answer when it is locked", async () => {
      const user = userEvent.setup();
      const change = vi.fn();
      render(
        <Dialog
          defaultOpen
          locked
          title="Delete it?"
          onOpenChange={change}
          actions={(close) => <button onClick={close}>Keep</button>}
        />,
      );
      escape();
      expect(change).not.toHaveBeenCalled();
      expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
      await user.click(screen.getByRole("button", { name: "Keep" }));
      expect(change).toHaveBeenCalledExactlyOnceWith(false);
    });

    it("lets the page scroll again once it is gone", () => {
      const { unmount } = render(<Dialog defaultOpen title="Hello" />);
      expect(document.documentElement.style.overflow).toBe("hidden");
      unmount();
      expect(document.documentElement.style.overflow).toBe("");
    });
  });

  describe(`${name}: Toast`, () => {
    it("shows, reads out, acts and goes", async () => {
      const user = userEvent.setup();
      const press = vi.fn();
      const closed = vi.fn();
      render(<Toaster />);
      act(() => void toast("Archived", { action: { label: "Undo", onPress: press }, onClose: closed }));
      expect(document.querySelector('[aria-live="polite"]')?.textContent).toContain("Archived");
      await expectReadable();
      await user.click(screen.getByRole("button", { name: "Undo" }));
      expect(press).toHaveBeenCalledOnce();
      expect(closed).toHaveBeenCalledOnce();
      await waitFor(() => expect(screen.queryByRole("button", { name: "Undo" })).toBeNull());
    });

    it("changes in place under the same name, and says bad news at once", async () => {
      render(<Toaster />);
      act(() => void toast("Saving", { id: "save", busy: true }));
      act(() => void toast("Not saved", { id: "save", tone: "danger" }));
      expect(screen.getAllByRole("listitem")).toHaveLength(1);
      expect(document.querySelector('[aria-live="assertive"]')?.textContent).toContain("Not saved");
      act(() => closeToast());
      await waitFor(() => expect(screen.queryAllByRole("listitem")).toHaveLength(0));
    });
  });

  describe(`${name}: Progress`, () => {
    it("says how far it is", async () => {
      const { rerender } = render(<Progress label="Upload" value={3} max={4} />);
      const bar = screen.getByRole("progressbar", { name: "Upload" });
      expect(bar.getAttribute("aria-valuenow")).toBe("3");
      expect(bar.getAttribute("aria-valuetext")).toBe("75%");
      await expectReadable();
      rerender(<Progress label="Upload" />);
      expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBeNull();
      rerender(<Progress label="Upload" variant="ring" value={9} max={4} />);
      expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("4");
      await expectReadable();
    });
  });
};
