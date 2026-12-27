import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { Marquee } from "@/components/ui/marquee";
import { PageTransition } from "@/components/ui/page-transition";
import { SwipeDeck } from "@/components/ui/swipe-deck";
import { SwipeableRow } from "@/components/ui/swipeable-row";
import { TextReveal } from "@/components/ui/text-reveal";
import { expectReadable } from "./setup";

// The test page does not know that an inert part is out of reach, so ask for it.
const reach = (name: string) => screen.getByRole("button", { name }).closest("[inert]") === null;

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

it("says a number whole, and rolls only its digits", async () => {
  const { container, rerender } = render(<AnimatedNumber value={1284} suffix=" boats" />);
  expect(container.querySelector(".sr-only")?.textContent).toBe("1,284 boats");
  const strips = () =>
    [...container.querySelectorAll<HTMLElement>("[style*=translate]")].map((strip) => strip.style.translate);
  expect(strips()).toEqual(["0 -10%", "0 -20%", "0 -80%", "0 -40%"]);
  rerender(<AnimatedNumber value={0.5} format={{ style: "percent" }} motion="none" />);
  expect(container.querySelector(".sr-only")?.textContent).toBe("50%");
  expect(container.querySelector<HTMLElement>("[style*=translate]")?.style.transition).toBe("none");
  await expectReadable();
});

it("has its words from the start", async () => {
  render(
    <>
      <TextReveal as="h2" by="line">
        The bay is quiet
      </TextReveal>
      <TextReveal>Before six</TextReveal>
    </>,
  );
  expect(screen.getByRole("heading", { name: "The bay is quiet" })).toBeTruthy();
  expect(screen.getByText("Before six").tagName).toBe("P");
  await expectReadable();
});

it("keeps the old view out of reach while it goes", async () => {
  vi.useFakeTimers();
  const { container, rerender } = render(
    <PageTransition view="a">
      <button>First</button>
    </PageTransition>,
  );
  rerender(
    <PageTransition view="b">
      <button>Second</button>
    </PageTransition>,
  );
  expect(screen.getAllByRole("button").map((each) => each.textContent)).toEqual(["Second"]);
  expect(container.querySelector("[data-old]")?.hasAttribute("inert")).toBe(true);
  act(() => void vi.advanceTimersByTime(400));
  expect(container.textContent).toBe("Second");
  rerender(
    <PageTransition view="b">
      <button>Third</button>
    </PageTransition>,
  );
  expect(container.textContent).toBe("Third");
  rerender(
    <PageTransition view="c" motion="none">
      <p>Last</p>
    </PageTransition>,
  );
  expect(container.textContent).toBe("Last");
});

it("passes by once for screen readers, and can be paused", async () => {
  const user = userEvent.setup();
  const { container, rerender } = render(
    <Marquee label="Lines">
      <span>Bay</span>
    </Marquee>,
  );
  expect(container.querySelectorAll("[aria-hidden][inert]")).toHaveLength(1);
  await user.click(screen.getByRole("button", { name: "Pause" }));
  expect(container.querySelector("[data-stops]")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Play" })).toBeTruthy();
  await expectReadable();
  rerender(
    <Marquee label="Lines" motion="none">
      <span>Bay</span>
    </Marquee>,
  );
  expect(screen.queryByRole("button")).toBeNull();
  expect(screen.getAllByText("Bay")).toHaveLength(1);
});

const pull = (element: Element, by: number, pointerType = "touch") => {
  fireEvent.pointerDown(element, { pointerId: 1, pointerType, clientX: 200, clientY: 10 });
  fireEvent.pointerMove(window, { pointerId: 1, clientX: 200 + by / 2, clientY: 10 });
  fireEvent.pointerMove(window, { pointerId: 1, clientX: 200 + by, clientY: 10 });
  fireEvent.pointerUp(window, { pointerId: 1, clientX: 200 + by, clientY: 10 });
};

it("shows actions with a swipe and with a button", async () => {
  const user = userEvent.setup();
  const mute = vi.fn();
  const change = vi.fn();
  render(
    <SwipeableRow
      label="Bay line"
      actions={[
        { label: "Mute", onPress: mute },
        { label: "Delete", danger: true },
      ]}
      onOpenChange={change}
    >
      Bay line
    </SwipeableRow>,
  );
  expect(reach("Mute")).toBe(false);
  await user.click(screen.getByRole("button", { name: "Show actions for Bay line" }));
  await expectReadable();
  await user.click(screen.getByRole("button", { name: "Mute" }));
  expect(mute).toHaveBeenCalled();
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Show actions for Bay line" }));
  pull(screen.getByText("Bay line"), -120);
  expect(change).toHaveBeenLastCalledWith(true);
  act(() => screen.getByRole("button", { name: "Delete" }).focus());
  await user.keyboard("{Escape}");
  expect(change).toHaveBeenLastCalledWith(false);
  pull(screen.getByText("Bay line"), 120);
  expect(reach("Delete")).toBe(false);
});

const cards = [
  { id: "a", label: "Lighthouse" },
  { id: "b", label: "Pier" },
];
it("answers a card with a swipe, a button and a key", async () => {
  const user = userEvent.setup();
  const answer = vi.fn();
  render(<SwipeDeck motion="none" cards={cards} onAnswer={answer} />);
  await expectReadable();
  pull(screen.getByText("Lighthouse"), 40);
  expect(answer).not.toHaveBeenCalled();
  pull(screen.getByText("Lighthouse"), 160);
  expect(answer).toHaveBeenLastCalledWith(cards[0], "accept");
  expect(screen.getByRole("status").textContent).toBe("Lighthouse: Keep. Pier");
  await user.tab();
  await user.keyboard("{ArrowLeft}");
  expect(answer).toHaveBeenLastCalledWith(cards[1], "skip");
  expect(screen.getByText("That was the last one.")).toBeTruthy();
  expect(
    screen.getByRole("button", { name: "Keep" }).hasAttribute("disabled") ||
      screen.getByRole("button", { name: "Keep" }).getAttribute("aria-disabled") === "true",
  ).toBe(true);
});
