import { readFileSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { look } from "@/lib/look";
import { looks } from "@/lib/looks";

const css = readFileSync("src/theme/looks.css", "utf8");
const named = looks.flatMap(({ id }) => (id ? [id] : []));

/** The colors of a look, in light and in dark. */
function colors(id: string) {
  const start = css.indexOf(`[data-look="${id}"],`);
  const block = css.slice(start, css.indexOf("}", start));
  return Object.fromEntries(
    [...block.matchAll(/--([\w-]+): light-dark\((#\w{6}), (#\w{6})\)/g)].map(([, name, light, dark]) => [name, [light, dark]]),
  );
}
const light = (hex: string) => {
  const [r, g, b] = [1, 3, 5]
    .map((at) => parseInt(hex.slice(at, at + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [low, high] = [light(a), light(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
};

describe("named looks", () => {
  it("has a rule for every name, and no shadow or glow", () => {
    for (const id of named) expect(css).toContain(`[data-look="${id}"]`);
    expect(css).not.toMatch(/box-shadow|drop-shadow|text-shadow/);
  });

  it.each(named)("%s keeps words readable in light and in dark", (id) => {
    const all = colors(id);
    const pairs = [
      ...["foreground", "muted", "subtle"].flatMap((word) => ["background", "surface", "raised", "tile"].map((on) => [word, on])),
      ["primary-foreground", "primary-from"],
      ["primary-foreground", "primary-to"],
      ["success", "success-surface"],
      ["warning", "warning-surface"],
      ["danger", "danger-surface"],
      ["info", "info-surface"],
    ].filter((pair) => pair.every((name) => all[name]));
    expect(pairs.length).toBeGreaterThan(11);
    for (const [word, on] of pairs)
      for (const mode of [0, 1])
        expect(contrast(all[word][mode], all[on][mode]), `${word} on ${on}, ${mode ? "dark" : "light"}`).toBeGreaterThanOrEqual(4.5);
  });

  it("puts a name on what is around the components, and changes nothing in them", () => {
    const inside = (
      <Card title="Boats">
        <Button>Book it</Button>
      </Card>
    );
    const { container, rerender } = render(<div {...look({})}>{inside}</div>);
    expect(container.firstElementChild?.hasAttribute("data-look")).toBe(false);
    const before = container.firstElementChild?.innerHTML;
    for (const name of named) {
      rerender(<div {...look({ name, theme: "light" })}>{inside}</div>);
      expect(container.firstElementChild?.getAttribute("data-look")).toBe(name);
      expect(container.firstElementChild?.innerHTML).toBe(before);
      expect(screen.getByRole("button", { name: "Book it" })).toBeTruthy();
    }
  });
});
