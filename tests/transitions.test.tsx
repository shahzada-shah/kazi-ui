import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Popover } from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { TagInput } from "@/components/ui/tag-input";
import { expectReadable } from "./setup";

const animate = vi.spyOn(Element.prototype, "animate");
beforeEach(() => animate.mockClear());

/** Stands in for the browser saying that something has another height. */
function growing() {
  let tell = () => {};
  const real = globalThis.ResizeObserver;
  globalThis.ResizeObserver = class {
    constructor(run: () => void) {
      tell = run;
    }
    observe() {}
    unobserve() {}
    disconnect() {
      tell = () => {};
    }
  } as unknown as typeof ResizeObserver;
  let height = 40;
  const size = vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockImplementation(() => height);
  return {
    to: (next: number) =>
      act(() => {
        height = next;
        tell();
      }),
    stop: () => {
      globalThis.ResizeObserver = real;
      size.mockRestore();
    },
  };
}

it("follows the height of what is in a card, only when asked and never without motion", () => {
  const box = growing();
  const { rerender } = render(<Card smooth>One</Card>);
  box.to(80);
  expect(animate.mock.calls[0][0]).toEqual([{ height: "40px" }, { height: "80px" }]);
  animate.mockClear();
  rerender(
    <Card key="still" smooth motion="none">
      One
    </Card>,
  );
  box.to(120);
  rerender(<Card key="plain">One</Card>);
  box.to(160);
  expect(animate).not.toHaveBeenCalled();
  box.stop();
});

it("fades from the shape to the real thing, and leaves nothing behind", async () => {
  const { container, rerender } = render(
    <Skeleton rows={2}>
      <p>Here</p>
    </Skeleton>,
  );
  expect(screen.queryByText("Here")).toBeNull();
  rerender(
    <Skeleton rows={2} loading={false}>
      <p>Here</p>
    </Skeleton>,
  );
  expect(screen.getByText("Here")).toBeTruthy();
  expect(animate).toHaveBeenCalled();
  await waitFor(() => expect(container.querySelectorAll("[aria-hidden]")).toHaveLength(0));
  animate.mockClear();
  rerender(
    <Skeleton key="still" motion="none">
      <p>Here</p>
    </Skeleton>,
  );
  rerender(
    <Skeleton key="still" motion="none" loading={false}>
      <p>Here</p>
    </Skeleton>,
  );
  expect(animate).not.toHaveBeenCalled();
});

it("fades a tag that goes, and nobody can reach it anymore", async () => {
  const user = userEvent.setup();
  const { container } = render(<TagInput label="Stops" defaultValue={["Market", "Island"]} />);
  await user.click(screen.getByRole("button", { name: "Remove Market" }));
  expect(screen.queryByRole("button", { name: "Remove Market" })).toBeNull();
  expect(animate).toHaveBeenCalled();
  await waitFor(() => expect(container.textContent).not.toContain("Marketed"));
  expect(container.querySelectorAll("li[data-flow]")).toHaveLength(2);
  await expectReadable(container);
});

it("lets cleared words fade, but not a password", async () => {
  const user = userEvent.setup();
  const { rerender } = render(<Input label="Name" clearable defaultValue="Harbor" />);
  await user.click(screen.getByRole("button", { name: "Clear" }));
  expect((screen.getByRole("textbox") as HTMLInputElement).value).toBe("");
  expect(animate).toHaveBeenCalled();
  animate.mockClear();
  rerender(<Input key="secret" label="Secret" type="password" clearable defaultValue="harbor" />);
  await user.click(screen.getByRole("button", { name: "Clear" }));
  expect(document.body.textContent).not.toContain("harbor");
  expect(animate).not.toHaveBeenCalled();
});

it("fades the digits of a number in place", () => {
  const { container, rerender } = render(<AnimatedNumber change="fade" value={19} />);
  const shown = () =>
    [...container.querySelectorAll("[aria-hidden] .col-start-1")]
      .filter((digit) => !digit.className.includes("opacity-0"))
      .map((digit) => digit.textContent)
      .join("");
  expect(shown()).toBe("19");
  rerender(<AnimatedNumber change="fade" value={24} />);
  expect(shown()).toBe("24");
  expect(container.querySelector(".sr-only")!.textContent).toBe("24");
});

it("opens a panel from the middle of its button", async () => {
  const user = userEvent.setup();
  render(
    <Popover content="Anyone can read it.">
      <button>Share</button>
    </Popover>,
  );
  await user.click(screen.getByRole("button", { name: "Share" }));
  expect(screen.getByRole("dialog").style.transformOrigin).toMatch(/px (0|100%)/);
});
