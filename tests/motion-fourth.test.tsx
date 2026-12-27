import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { ListGroup } from "@/components/ui/list-group";
import { Fade, Slide, Zoom } from "@/components/ui/presence";
import { ReadingHighlight } from "@/components/ui/reading-highlight";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { Sidebar } from "@/components/ui/sidebar";
import { TextSwap } from "@/components/ui/text-swap";
import { expectReadable } from "./setup";

/** Puts everything on the page `top` pixels down, on a page of 3000 in a window of 1000. */
let top = 0;
function scrollTo(next: number) {
  top = next;
  act(() => {
    fireEvent.scroll(window);
    vi.advanceTimersByTime(20);
  });
}

beforeEach(() => {
  top = 1500;
  vi.useFakeTimers({ shouldAdvanceTime: true });
  vi.stubGlobal("innerHeight", 1000);
  vi.spyOn(document.documentElement, "scrollHeight", "get").mockReturnValue(3000);
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(() => ({
    top,
    bottom: top + 100,
    left: 0,
    right: 100,
    width: 100,
    height: 100,
    x: 0,
    y: top,
    toJSON: () => ({}),
  }));
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
const user = () => userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

/** The page has gone this far. */
const down = (pixels: number) => {
  document.documentElement.scrollTop = pixels;
  scrollTo(1500 - pixels);
};
afterEach(() => {
  document.documentElement.scrollTop = 0;
});

it("brings something in as the page scrolls, and leaves it there", async () => {
  render(<ScrollReveal data-testid="box">Night boats</ScrollReveal>);
  const box = screen.getByTestId("box");
  expect(box.style.opacity).toBe("0");
  down(650);
  expect(Number(box.style.opacity)).toBeGreaterThan(0);
  expect(Number(box.style.opacity)).toBeLessThan(1);
  down(900);
  expect(box.style.opacity).toBe("");
  down(0);
  expect(box.style.opacity).toBe("");
  await expectReadable();
});

it("goes back out when asked to, and only fades", () => {
  render(
    <ScrollReveal again effect="fade" data-testid="box">
      Night boats
    </ScrollReveal>,
  );
  const box = screen.getByTestId("box");
  down(900);
  expect(box.style.opacity).toBe("");
  down(0);
  expect(box.style.opacity).toBe("0");
  expect(box.style.transform).toBe("");
});

it("brings the children in one after the other", () => {
  render(
    <ScrollReveal each data-testid="box">
      <p>One</p>
      <p>Two</p>
    </ScrollReveal>,
  );
  down(700);
  const [one, two] = [screen.getByText("One"), screen.getByText("Two")];
  expect(Number(one.style.opacity || 1)).toBeGreaterThan(Number(two.style.opacity || 1));
  expect(screen.getByTestId("box").style.opacity).toBe("");
});

it("shows at once what is seen first, and everything without motion", () => {
  top = 200;
  const { rerender } = render(
    <ScrollReveal key="a" data-testid="box">
      Here
    </ScrollReveal>,
  );
  expect(screen.getByTestId("box").style.opacity).toBe("");
  top = 1500;
  rerender(
    <ScrollReveal key="b" motion="none" data-testid="box">
      Here
    </ScrollReveal>,
  );
  expect(screen.getByTestId("box").style.opacity).toBe("");
});

it("darkens words as they are read", async () => {
  const { container, rerender } = render(<ReadingHighlight as="h2">The first boat leaves</ReadingHighlight>);
  const later = () => [...container.querySelectorAll("[data-later]")].map((word) => word.textContent);
  expect(screen.getByRole("heading", { name: "The first boat leaves" })).toBeTruthy();
  expect(later()).toEqual(["first", "boat", "leaves"]);
  down(950);
  expect(later().length).toBeGreaterThan(0);
  expect(later().length).toBeLessThan(3);
  down(1300);
  expect(later()).toEqual([]);
  rerender(
    <ReadingHighlight key="still" motion="none">
      The first boat leaves
    </ReadingHighlight>,
  );
  expect(later()).toEqual([]);
  await expectReadable();
});

it.each([
  ["Fade", Fade],
  ["Slide", Slide],
  ["Zoom", Zoom],
] as const)("%s leaves the page once it has gone", (_, Kind) => {
  const gone = vi.fn();
  const { rerender } = render(
    <Kind open onGone={gone}>
      <button>Go</button>
    </Kind>,
  );
  rerender(
    <Kind open={false} onGone={gone}>
      <button>Go</button>
    </Kind>,
  );
  expect(screen.getByText("Go").closest("[inert]")).toBeTruthy();
  expect(gone).not.toHaveBeenCalled();
  rerender(
    <Kind open onGone={gone}>
      <button>Go</button>
    </Kind>,
  );
  act(() => vi.advanceTimersByTime(500));
  expect(screen.getByRole("button", { name: "Go" }).closest("[inert]")).toBeNull();
  rerender(
    <Kind open={false} onGone={gone}>
      <button>Go</button>
    </Kind>,
  );
  act(() => vi.advanceTimersByTime(500));
  expect(screen.queryByText("Go")).toBeNull();
  expect(gone).toHaveBeenCalledTimes(1);
});

it("keeps what was typed while it is gone", async () => {
  const people = user();
  const { rerender } = render(
    <Fade keeps>
      <input aria-label="Name" />
    </Fade>,
  );
  await people.type(screen.getByLabelText("Name"), "Heron");
  rerender(
    <Fade keeps open={false}>
      <input aria-label="Name" />
    </Fade>,
  );
  act(() => vi.advanceTimersByTime(500));
  expect(screen.queryByRole("textbox")).toBeNull();
  rerender(
    <Fade keeps>
      <input aria-label="Name" />
    </Fade>,
  );
  expect(screen.getByLabelText<HTMLInputElement>("Name").value).toBe("Heron");
});

it("swaps words in place, and says them once", async () => {
  const prices = ["$9 a month", "$90 a year"];
  const { container, rerender } = render(
    <TextSwap as="h3" announces among={prices}>
      {prices[0]}
    </TextSwap>,
  );
  expect(screen.getByRole("heading", { name: "$9 a month" })).toBeTruthy();
  expect(screen.getByRole("status").textContent).toBe("");
  rerender(
    <TextSwap as="h3" announces among={prices}>
      {prices[1]}
    </TextSwap>,
  );
  expect(screen.getByRole("status").textContent).toBe("$90 a year");
  // The two that keep the room, the old one, the new one and what is said.
  expect(container.querySelectorAll("h3 > span")).toHaveLength(5);
  act(() => vi.advanceTimersByTime(400));
  expect(container.querySelectorAll("h3 > span")).toHaveLength(4);
  await expectReadable();
  rerender(
    <TextSwap as="h3" motion="none" announces among={prices}>
      {prices[0]}
    </TextSwap>,
  );
  expect(container.querySelectorAll("h3 > span")).toHaveLength(4);
});

it("glides one surface along a List Group and a Sidebar, for the mouse and the keyboard", async () => {
  const people = user();
  const { container, rerender } = render(
    <ListGroup
      label="Settings"
      items={[
        { label: "Profile", href: "#a" },
        { label: "Plan", onPress: () => {} },
        { label: "Closed", onPress: () => {}, disabled: true },
      ]}
    />,
  );
  expect(container.querySelectorAll("[data-glide]")).toHaveLength(2);
  expect(screen.getAllByRole("listitem")).toHaveLength(3);
  await people.hover(screen.getByText("Profile"));
  await people.tab();
  expect(document.activeElement?.textContent).toContain("Profile");
  await expectReadable();
  rerender(<ListGroup label="Facts" items={[{ label: "Only text" }]} />);
  expect(container.querySelectorAll("[role=presentation]")).toHaveLength(0);
  rerender(
    <Sidebar
      label="App"
      groups={[
        {
          items: [
            { label: "Home", href: "#home" },
            { label: "Work", items: [{ label: "Harbor", href: "#h" }] },
          ],
        },
      ]}
    />,
  );
  expect(container.querySelectorAll("[data-glide]").length).toBeGreaterThan(1);
  await expectReadable();
});

it("opens a dialog out of what was pressed, and goes back into it", async () => {
  const people = user();
  top = 100;
  const animate = vi.spyOn(Element.prototype, "animate");
  render(
    <Dialog enterMotion="expand" title="Bay line" trigger={<Button>Open it</Button>}>
      Every 20 minutes.
    </Dialog>,
  );
  await people.click(screen.getByRole("button", { name: "Open it" }));
  const ways = () =>
    animate.mock.calls.filter(([frames]) => Array.isArray(frames) && frames.some((frame) => "clipPath" in frame))
      .length;
  expect(ways()).toBe(1);
  await people.click(screen.getByRole("button", { name: "Close" }));
  expect(ways()).toBe(2);
});

it("simply opens when there is less motion", async () => {
  const people = user();
  const animate = vi.spyOn(Element.prototype, "animate");
  render(<Dialog enterMotion="expand" motion="none" title="Bay line" trigger={<Button>Open it</Button>} />);
  await people.click(screen.getByRole("button", { name: "Open it" }));
  expect(
    animate.mock.calls.filter(([frames]) => Array.isArray(frames) && frames.some((frame) => "clipPath" in frame)),
  ).toHaveLength(0);
  expect(screen.getByRole("dialog", { name: "Bay line" })).toBeTruthy();
});
