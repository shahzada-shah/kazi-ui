import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Dropdown as Free } from "@/components/ui/dropdown";
import { expectReadable } from "../setup";

export const fruit = ["Apple", "Banana", "Cherry", "Date"];
export const options = () => screen.getAllByRole("option").map(({ textContent }) => textContent);
export const focused = () => document.activeElement?.textContent;

export const dropdownSuite = (name: string, Dropdown: typeof Free) =>
  describe(name, () => {
    it("picks one with the mouse, closes and gives the focus back", async () => {
      const user = userEvent.setup();
      const change = vi.fn();
      render(<Dropdown label="Fruit" items={fruit} onValueChange={change} />);
      const button = screen.getByRole("button", { name: /^Fruit/ });
      expect(button).toHaveProperty("ariaExpanded", "false");
      await user.click(button);
      expect(button.getAttribute("aria-expanded")).toBe("true");
      expect(options()).toEqual(fruit);
      await expectReadable();
      await user.click(screen.getByRole("option", { name: "Cherry" }));
      expect(change).toHaveBeenCalledExactlyOnceWith("Cherry");
      expect(button.getAttribute("aria-expanded")).toBe("false");
      expect(document.activeElement).toBe(button);
      expect(button.getAttribute("aria-label")).toBe("Fruit: Cherry");
      await user.click(button);
      expect(screen.getByRole("option", { name: "Cherry" }).getAttribute("aria-selected")).toBe("true");
      await user.click(button);
      expect(button.getAttribute("aria-expanded")).toBe("false");
    });

    it("works with the keys alone", async () => {
      const user = userEvent.setup();
      const change = vi.fn();
      render(
        <Dropdown
          label="Fruit"
          items={[...fruit.slice(0, 2), { label: "Fig", disabled: true }, ...fruit.slice(2)]}
          onValueChange={change}
        />,
      );
      await user.tab();
      await user.keyboard("{ArrowDown}");
      expect(focused()).toBe("Apple");
      await user.keyboard("{ArrowDown}{ArrowDown}");
      expect(focused()).toBe("Cherry");
      await user.keyboard("{ArrowDown}{ArrowDown}");
      expect(focused()).toBe("Apple");
      await user.keyboard("{End}");
      expect(focused()).toBe("Date");
      await user.keyboard("b");
      expect(focused()).toBe("Banana");
      await user.keyboard("{Enter}");
      expect(change).toHaveBeenCalledExactlyOnceWith("Banana");
      expect(document.activeElement).toBe(screen.getByRole("button", { name: /^Fruit/ }));
      await user.keyboard("{Enter}");
      await waitFor(() => expect(focused()).toBe("Banana"));
      await user.keyboard("{ArrowDown}{Escape}");
      expect(change).toHaveBeenCalledOnce();
      expect(document.activeElement).toBe(screen.getByRole("button", { name: "Fruit: Banana" }));
      await user.keyboard("{ArrowUp}");
      await user.keyboard("{Escape}");
    });

    it("picks by letter while closed", async () => {
      const user = userEvent.setup();
      const change = vi.fn();
      render(<Dropdown label="Fruit" items={fruit} onValueChange={change} />);
      await user.tab();
      await user.keyboard("c");
      expect(change).toHaveBeenCalledExactlyOnceWith("Cherry");
    });

    it("closes on Tab and on a press outside", async () => {
      const user = userEvent.setup();
      render(
        <>
          <Dropdown label="Fruit" items={fruit} />
          <button>After</button>
        </>,
      );
      const button = screen.getByRole("button", { name: /^Fruit/ });
      await user.click(button);
      await user.tab();
      expect(button.getAttribute("aria-expanded")).toBe("false");
      expect(focused()).toBe("After");
      await user.click(button);
      await user.click(screen.getByText("After"));
      expect(button.getAttribute("aria-expanded")).toBe("false");
    });

    it("picks several, up to a limit", async () => {
      const user = userEvent.setup();
      const change = vi.fn();
      const { container } = render(
        <Dropdown label="Fruit" mode="multiple" max={2} name="fruit" items={fruit} onValueChange={change} />,
      );
      await user.click(screen.getByRole("button", { name: /^Fruit/ }));
      expect(screen.getByRole("listbox").getAttribute("aria-multiselectable")).toBe("true");
      await user.click(screen.getByRole("option", { name: "Apple" }));
      await user.click(screen.getByRole("option", { name: "Date" }));
      await user.click(screen.getByRole("option", { name: "Banana" }));
      expect(change).toHaveBeenLastCalledWith(["Apple", "Date"]);
      expect(screen.getByRole("option", { name: "Banana" }).getAttribute("aria-disabled")).toBe("true");
      expect([...container.querySelectorAll<HTMLInputElement>("input[name=fruit]")].map(({ value }) => value)).toEqual([
        "Apple",
        "Date",
      ]);
      await expectReadable();
      await user.click(screen.getByRole("option", { name: "Apple" }));
      expect(change).toHaveBeenLastCalledWith(["Date"]);
      await user.click(screen.getByRole("button", { name: "Clear" }));
      expect(change).toHaveBeenLastCalledWith([]);
    });

    it("selects all", async () => {
      const user = userEvent.setup();
      const change = vi.fn();
      render(<Dropdown label="Fruit" mode="multiple" items={fruit} onValueChange={change} />);
      await user.tab();
      await user.keyboard("{ArrowDown} {ArrowDown} ");
      expect(change).toHaveBeenLastCalledWith(["Apple", "Banana"]);
      await user.click(screen.getByRole("button", { name: "Clear" }));
      await user.click(screen.getByRole("button", { name: "Select all" }));
      expect(change).toHaveBeenLastCalledWith(fruit);
    });

    it("runs actions from a menu", async () => {
      const user = userEvent.setup();
      const action = vi.fn();
      const select = vi.fn();
      render(
        <Dropdown
          label="More"
          variant="icon"
          mode="actions"
          onAction={action}
          items={[
            { label: "Copy", onSelect: select },
            { label: "Lock", disabled: true },
            { label: "Wrap", checked: true },
            { label: "Delete", danger: true, confirm: "Really delete?" },
          ]}
        />,
      );
      const button = screen.getByRole("button", { name: "More" });
      expect(button.getAttribute("aria-haspopup")).toBe("true");
      await user.tab();
      await user.keyboard("{Enter}");
      expect(screen.getByRole("menu")).toBeTruthy();
      expect(focused()).toBe("Copy");
      await expectReadable();
      await user.keyboard("{ArrowDown}");
      expect(screen.getByRole("menuitemcheckbox", { name: "Wrap" }).getAttribute("aria-checked")).toBe("true");
      expect(focused()).toBe("Wrap");
      await user.keyboard("{Enter}");
      expect(action).toHaveBeenLastCalledWith("Wrap");
      expect(button.getAttribute("aria-expanded")).toBe("true");
      await user.keyboard("{ArrowDown}{Enter}");
      expect(action).toHaveBeenCalledOnce();
      expect(screen.getByRole("menuitem", { name: "Really delete?" })).toBeTruthy();
      await user.keyboard("{Escape}");
      expect(screen.getByRole("menuitem", { name: "Delete" })).toBeTruthy();
      await user.keyboard("{Home}{Enter}");
      expect(action).toHaveBeenLastCalledWith("Copy");
      expect(select).toHaveBeenCalledOnce();
      expect(document.activeElement).toBe(button);
    });

    it("asks twice before a dangerous action", async () => {
      const user = userEvent.setup();
      const action = vi.fn();
      render(
        <Dropdown
          label="More"
          variant="icon"
          mode="actions"
          onAction={action}
          items={[{ label: "Delete", confirm: "Sure?" }]}
        />,
      );
      await user.click(screen.getByRole("button", { name: "More" }));
      await user.click(screen.getByRole("menuitem"));
      await new Promise((done) => setTimeout(done, 400));
      await user.click(screen.getByRole("menuitem"));
      expect(action).toHaveBeenCalledExactlyOnceWith("Delete");
    });

    it("searches, and reads out where it is", async () => {
      const user = userEvent.setup();
      const change = vi.fn();
      render(<Dropdown label="Fruit" search items={fruit} onValueChange={change} />);
      await user.click(screen.getByRole("button", { name: /^Fruit/ }));
      const box = screen.getByRole("combobox", { name: "Search" });
      expect(document.activeElement).toBe(box);
      await user.keyboard("an");
      expect(options()).toEqual(["Banana"]);
      await waitFor(() =>
        expect(document.getElementById(box.getAttribute("aria-activedescendant")!)?.textContent).toBe("Banana"),
      );
      await expectReadable();
      await user.keyboard("{Enter}");
      expect(change).toHaveBeenCalledExactlyOnceWith("Banana");
      await user.keyboard("{Enter}");
      expect((screen.getByRole("combobox", { name: "Search" }) as HTMLInputElement).value).toBe("");
      await user.keyboard("zzz");
      expect(screen.queryAllByRole("option")).toEqual([]);
      expect(screen.getByRole("status").textContent).toBe("No matches");
      await user.keyboard("{Escape}");
      expect(document.activeElement).toBe(screen.getByRole("button", { name: /^Fruit/ }));
    });

    it("adds what was typed", async () => {
      const user = userEvent.setup();
      const change = vi.fn();
      render(<Dropdown label="Fruit" items={fruit} onCreate={(typed) => typed.toLowerCase()} onValueChange={change} />);
      await user.click(screen.getByRole("button", { name: /^Fruit/ }));
      await user.keyboard("Kiwi");
      await waitFor(() => expect(screen.getByRole("combobox").getAttribute("aria-activedescendant")).toBeTruthy());
      await user.keyboard("{Enter}");
      expect(change).toHaveBeenCalledExactlyOnceWith("kiwi");
      expect(screen.getByRole("button", { name: "Fruit: Kiwi" })).toBeTruthy();
    });

    it("fetches, and can try again", async () => {
      const user = userEvent.setup();
      let fail = true;
      const items = vi.fn(async (typed: string) => {
        if (fail) throw new Error("offline");
        return fruit.filter((each) => each.toLowerCase().includes(typed));
      });
      render(<Dropdown label="Fruit" items={items} />);
      await user.click(screen.getByRole("button", { name: /^Fruit/ }));
      const again = await screen.findByRole("button", { name: "Try again" });
      fail = false;
      await user.click(again);
      await waitFor(() => expect(options()).toEqual(fruit));
      await user.keyboard("ch");
      await waitFor(() => expect(options()).toEqual(["Cherry"]));
    });

    it("does nothing while disabled, and empties when cleared", async () => {
      const user = userEvent.setup();
      const { rerender } = render(<Dropdown label="Fruit" items={fruit} defaultValue="Date" clearable disabled />);
      await user.click(screen.getByRole("button", { name: "Fruit: Date" }));
      expect(screen.queryByRole("option")).toBeNull();
      rerender(<Dropdown label="Fruit" items={fruit} defaultValue="Date" clearable />);
      await user.click(screen.getByRole("button", { name: "Clear" }));
      expect(screen.getByRole("button", { name: "Fruit: Choose" })).toBe(document.activeElement);
    });

    it("is a list by itself", async () => {
      const user = userEvent.setup();
      const change = vi.fn();
      render(
        <Dropdown
          variant="plain"
          label="Fruit"
          items={[{ heading: "Red", items: ["Apple", "Cherry"] }]}
          onValueChange={change}
        />,
      );
      const list = screen.getByRole("listbox", { name: "Fruit" });
      expect(within(list).getByRole("group", { name: "Red" })).toBeTruthy();
      await expectReadable();
      await user.tab();
      expect(focused()).toBe("Apple");
      await user.keyboard("{ArrowDown}{Enter}");
      expect(change).toHaveBeenCalledExactlyOnceWith("Cherry");
    });
  });
