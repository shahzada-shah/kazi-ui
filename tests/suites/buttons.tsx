import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Button as FreeButton } from "@/components/ui/button";
import type { ButtonGroup as FreeGroup } from "@/components/ui/button-group";
import type { CloseButton as FreeClose } from "@/components/ui/close-button";
import type { ReactionButton as FreeReaction } from "@/components/ui/reaction-button";
import type { ToggleButton as FreeToggle } from "@/components/ui/toggle-button";
import type { ToggleButtonGroup as FreeToggles } from "@/components/ui/toggle-button-group";
import { expectReadable } from "../setup";

type Family = {
  Button: typeof FreeButton;
  ButtonGroup: typeof FreeGroup;
  CloseButton: typeof FreeClose;
  ToggleButton: typeof FreeToggle;
  ToggleButtonGroup: typeof FreeToggles;
  ReactionButton: typeof FreeReaction;
};

const icon = <svg aria-hidden />;
const focusedItem = () => (document.activeElement as HTMLElement).dataset.item;

export const buttonSuite = (
  name: string,
  { Button, ButtonGroup, CloseButton, ToggleButton, ToggleButtonGroup, ReactionButton }: Family,
) =>
  describe(name, () => {
    it("presses with a mouse and the keys, and not while it works", async () => {
      const user = userEvent.setup();
      const press = vi.fn();
      const { rerender } = render(<Button onClick={press}>Save</Button>);
      await user.click(screen.getByRole("button", { name: "Save" }));
      await user.keyboard("{Enter} ");
      expect(press).toHaveBeenCalledTimes(3);
      rerender(
        <Button onClick={press} busy="Saving">
          Save
        </Button>,
      );
      const button = screen.getByRole("button", { name: "Saving" });
      expect(button.getAttribute("aria-busy")).toBe("true");
      await user.click(button);
      expect(press).toHaveBeenCalledTimes(3);
      expect(document.activeElement).toBe(button);
      await expectReadable();
    });

    it("says why it is off, and does not send the form", async () => {
      const user = userEvent.setup();
      const press = vi.fn();
      const send = vi.fn((event: React.FormEvent) => event.preventDefault());
      render(
        <form onSubmit={send}>
          <Button type="submit" onClick={press} disabled="Pick a file first">
            Upload
          </Button>
        </form>,
      );
      await user.tab();
      const button = screen.getByRole("button", { name: "Upload" });
      expect(document.activeElement).toBe(button);
      expect(document.getElementById(button.getAttribute("aria-describedby")!)?.textContent).toBe("Pick a file first");
      await user.keyboard("{Enter}");
      await user.click(button);
      expect(press).not.toHaveBeenCalled();
      expect(send).not.toHaveBeenCalled();
      await expectReadable();
    });

    it("is a real link with an address, until it is off", () => {
      const { rerender } = render(<Button href="/guide">Guide</Button>);
      expect(screen.getByRole("link", { name: "Guide" }).getAttribute("href")).toBe("/guide");
      rerender(
        <Button href="/guide" disabled>
          Guide
        </Button>,
      );
      const link = screen.getByRole("link", { name: "Guide" });
      expect(link.hasAttribute("href")).toBe(false);
      expect(link.getAttribute("aria-disabled")).toBe("true");
    });

    it("groups buttons, and turns all of them off", async () => {
      const press = vi.fn();
      render(
        <ButtonGroup label="Pages" disabled>
          <Button onClick={press}>Previous</Button>
          <Button icon={icon} aria-label="Next" />
        </ButtonGroup>,
      );
      expect(screen.getByRole("group", { name: "Pages" })).toBeTruthy();
      for (const button of screen.getAllByRole("button")) expect(button).toHaveProperty("disabled", true);
      await expectReadable();
    });

    it("closes", async () => {
      const user = userEvent.setup();
      const close = vi.fn();
      render(<CloseButton label="Close the dialog" onClose={close} />);
      await user.click(screen.getByRole("button", { name: "Close the dialog" }));
      expect(close).toHaveBeenCalledOnce();
      await expectReadable();
    });

    it("turns on and off, and counts along", async () => {
      const user = userEvent.setup();
      const change = vi.fn();
      render(<ToggleButton label="Star" icon={icon} iconOn={icon} count={104} onPressedChange={change} />);
      const button = screen.getByRole("button", { name: "Star 104" });
      expect(button.getAttribute("aria-pressed")).toBe("false");
      await user.click(button);
      expect(change).toHaveBeenLastCalledWith(true);
      expect(screen.getByRole("button", { name: "Star 105", pressed: true })).toBe(button);
      await user.keyboard(" ");
      expect(change).toHaveBeenLastCalledWith(false);
      await expectReadable();
    });

    it("says the state once when its words change, and knows mixed", async () => {
      const user = userEvent.setup();
      const { unmount } = render(<ToggleButton label="Follow" labelOn="Following" />);
      const button = screen.getByRole("button", { name: "Follow" });
      expect(button.hasAttribute("aria-pressed")).toBe(false);
      await user.click(button);
      expect(screen.getByRole("button", { name: "Following" })).toBe(button);
      unmount();
      const change = vi.fn();
      render(<ToggleButton label="Bold" pressed="mixed" onPressedChange={change} />);
      expect(screen.getByRole("button", { name: "Bold" }).getAttribute("aria-pressed")).toBe("mixed");
      await user.click(screen.getByRole("button", { name: "Bold" }));
      expect(change).toHaveBeenCalledExactlyOnceWith(true);
    });

    it("picks one with the arrows, and sends it with a form", async () => {
      const user = userEvent.setup();
      const change = vi.fn();
      const { container } = render(
        <ToggleButtonGroup
          label="View"
          name="view"
          items={["Day", { label: "Week", disabled: true }, "Month"]}
          defaultValue="Day"
          onValueChange={change}
        />,
      );
      expect(screen.getByRole("radiogroup", { name: "View" })).toBeTruthy();
      await user.tab();
      await user.keyboard("{ArrowRight}");
      expect(change).toHaveBeenLastCalledWith("Month");
      expect(focusedItem()).toBe("Month");
      expect(container.querySelector("input")?.value).toBe("Month");
      await user.click(screen.getByRole("radio", { name: "Month" }));
      expect(change).toHaveBeenCalledOnce();
      await expectReadable();
    });

    it("picks several, up to a most, and can be emptied", async () => {
      const user = userEvent.setup();
      const change = vi.fn();
      render(
        <ToggleButtonGroup
          mode="multiple"
          label="Style"
          max={2}
          items={["Bold", "Italic", "Underline"]}
          onValueChange={change}
        />,
      );
      await user.tab();
      await user.keyboard(" {ArrowRight} ");
      expect(change).toHaveBeenLastCalledWith(["Bold", "Italic"]);
      expect(screen.getByRole("button", { name: "Underline" })).toHaveProperty("disabled", true);
      await user.click(screen.getByRole("button", { name: "Bold" }));
      await user.click(screen.getByRole("button", { name: "Italic" }));
      expect(change).toHaveBeenLastCalledWith([]);
      await expectReadable();
    });

    it("reacts, counts, and takes it back", async () => {
      const user = userEvent.setup();
      render(<ReactionButton emoji="❤️" label="Heart" count={12} defaultPressed />);
      const button = screen.getByRole("button", { name: "Heart, 12", pressed: true });
      await user.click(button);
      expect(screen.getByRole("button", { name: "Heart, 11", pressed: false })).toBe(button);
      await act(() => user.keyboard("{Enter}"));
      expect(button.getAttribute("aria-label")).toBe("Heart, 12");
      await expectReadable();
    });
  });
