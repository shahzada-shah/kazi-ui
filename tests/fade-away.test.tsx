import { render, screen } from "@testing-library/react";
import { useRef } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useFadeAway } from "@/hooks/use-fade-away";

let fades: { onfinish?: () => void }[] = [];
beforeEach(() => {
  fades = [];
  Object.assign(HTMLElement.prototype, {
    showPopover: vi.fn(),
    animate() {
      const fade = {};
      fades.push(fade);
      return fade;
    },
  });
});
afterEach(() => {
  for (const name of ["showPopover", "animate"]) Reflect.deleteProperty(HTMLElement.prototype, name);
});

function Menu({ open, still = false }: { open: boolean; still?: boolean }) {
  const panel = useRef<HTMLDivElement>(null);
  useFadeAway(panel, open);
  return (
    <div>
      {open && (
        <div ref={panel} id="menu" data-testid="menu" style={{ transitionDuration: still ? "0s" : "0.15s" }}>
          Copy
        </div>
      )}
    </div>
  );
}

it("fades after it has closed, where nobody can reach it, and then it is gone", async () => {
  const { rerender } = render(<Menu open />);
  rerender(<Menu open={false} />);
  await Promise.resolve();
  const menu = screen.getByTestId("menu");
  expect(menu.ariaHidden).toBe("true");
  expect(menu.id).toBe("");
  expect(menu.style.pointerEvents).toBe("none");
  fades[0].onfinish?.();
  expect(screen.queryByTestId("menu")).toBeNull();
});

it("makes room at once when it opens again", async () => {
  const { rerender } = render(<Menu open />);
  rerender(<Menu open={false} />);
  await Promise.resolve();
  rerender(<Menu open />);
  expect(screen.getAllByTestId("menu")).toHaveLength(1);
  expect(screen.getByTestId("menu").id).toBe("menu");
});

it("is gone at once without motion, or when all around it goes", async () => {
  const { rerender, unmount } = render(<Menu open still />);
  rerender(<Menu open={false} still />);
  await Promise.resolve();
  expect(screen.queryByTestId("menu")).toBeNull();
  rerender(<Menu open />);
  unmount();
  await Promise.resolve();
  expect(document.querySelector("#menu")).toBeNull();
  expect(fades).toHaveLength(0);
});
