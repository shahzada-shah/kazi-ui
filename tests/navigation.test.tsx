import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { AnchorNavigation } from "@/components/ui/anchor-navigation";
import { Dock } from "@/components/ui/dock";
import { SkipLink } from "@/components/ui/skip-link";
import { TreeView } from "@/components/ui/tree-view";
import { expectReadable } from "./setup";

afterEach(() => vi.unstubAllGlobals());
const items = [
  { label: "Lines", items: [{ label: "Bay" }, { label: "Coast", items: [{ label: "Night" }] }] },
  { label: "Piers", items: [] },
  { label: "Readme" },
];
const focused = () => (document.activeElement as HTMLElement).dataset.tree;

it("goes through a tree with the arrow keys and letters", async () => {
  const user = userEvent.setup();
  const pick = vi.fn();
  const open = vi.fn();
  render(<TreeView label="Files" items={items} onValueChange={pick} onExpandedChange={open} />);
  await user.tab();
  expect(focused()).toBe("Lines");
  await user.keyboard("{ArrowDown}");
  expect(focused()).toBe("Piers");
  await user.keyboard("{Home}{ArrowRight}");
  expect(open).toHaveBeenLastCalledWith(["Lines"]);
  await user.keyboard("{ArrowRight}");
  expect(focused()).toBe("Bay");
  await user.keyboard("c");
  expect(focused()).toBe("Coast");
  await user.keyboard("{Enter}");
  expect(pick).toHaveBeenLastCalledWith("Coast");
  expect(screen.getByRole("treeitem", { name: "Coast" }).getAttribute("aria-selected")).toBe("true");
  expect(screen.getByRole("treeitem", { name: "Night" }).getAttribute("aria-level")).toBe("3");
  await expectReadable();
  await user.keyboard("{ArrowLeft}{ArrowLeft}");
  expect(focused()).toBe("Lines");
  await user.keyboard("{ArrowLeft}{End}");
  expect(open).toHaveBeenLastCalledWith([]);
  expect(focused()).toBe("Readme");
});

it("opens and picks a row with a press and with a finger", async () => {
  const user = userEvent.setup();
  const pick = vi.fn();
  render(<TreeView items={[...items, { label: "Closed", disabled: true }]} onValueChange={pick} />);
  await user.click(screen.getByText("Lines"));
  expect(screen.getByRole("treeitem", { name: "Lines" }).getAttribute("aria-expanded")).toBe("true");
  await user.pointer([{ keys: "[TouchA>]", target: screen.getByText("Bay") }, { keys: "[/TouchA]" }]);
  expect(pick).toHaveBeenLastCalledWith("Bay");
  await user.click(screen.getByText("Closed"));
  expect(pick).toHaveBeenLastCalledWith("Bay");
});

it("names every icon in a dock, and goes through it with the arrow keys", async () => {
  const user = userEvent.setup();
  const press = vi.fn();
  render(
    <Dock
      items={[
        { label: "Map", href: "#map", current: true },
        { label: "Messages", count: 3, onPress: press },
        { label: "Off", disabled: true },
      ]}
    />,
  );
  expect(screen.getByRole("link", { name: "Map" }).getAttribute("aria-current")).toBe("page");
  await user.tab();
  await user.keyboard("{ArrowRight}{Enter}");
  expect(press).toHaveBeenCalledOnce();
  await user.pointer([
    { keys: "[TouchA>]", target: screen.getByRole("button", { name: "Messages, 3" }) },
    { keys: "[/TouchA]" },
  ]);
  expect(press).toHaveBeenCalledTimes(2);
  await expectReadable();
});

it("marks the part that is in view, and keeps a pressed one until someone scrolls", async () => {
  const watched = new Map<Element, (on: boolean) => void>();
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(private run: (entries: { isIntersecting: boolean }[]) => void) {}
      observe(element: Element) {
        watched.set(element, (on) => this.run([{ isIntersecting: on }]));
      }
      disconnect() {}
    },
  );
  const user = userEvent.setup();
  const active = vi.fn();
  render(
    <>
      <AnchorNavigation
        title="On this page"
        items={[
          { label: "One", href: "#one" },
          { label: "Two", href: "two", items: [{ label: "Three", href: "#three" }] },
        ]}
        onActiveChange={active}
      />
      <h2 id="one">1</h2>
      <h2 id="two">2</h2>
      <h2 id="three">3</h2>
    </>,
  );
  const see = (id: string, on: boolean) => act(() => watched.get(document.getElementById(id)!)!(on));
  const current = () =>
    screen
      .getAllByRole("link")
      .filter((link) => link.hasAttribute("aria-current"))
      .map((link) => link.textContent);
  see("one", true);
  expect(current()).toEqual(["One"]);
  see("two", true);
  see("one", false);
  expect(current()).toEqual(["Two"]);
  see("two", false);
  expect(current()).toEqual(["Two"]);
  await user.click(screen.getByRole("link", { name: "Three" }));
  expect(current()).toEqual(["Three"]);
  see("one", true);
  expect(current()).toEqual(["Three"]);
  act(() => void window.dispatchEvent(new Event("wheel")));
  expect(current()).toEqual(["One"]);
  expect(active.mock.calls.map(([id]) => id)).toEqual(["one", "two", "three", "one"]);
  await expectReadable();
});

it("skips to the content with the keyboard", async () => {
  const user = userEvent.setup();
  render(
    <>
      <SkipLink />
      <a href="#x">Menu</a>
      <main id="main">Hello</main>
    </>,
  );
  await user.tab();
  expect(document.activeElement).toBe(screen.getByRole("link", { name: "Skip to the content" }));
  await user.keyboard("{Enter}");
  expect(document.activeElement).toBe(screen.getByRole("main"));
  await expectReadable();
});
