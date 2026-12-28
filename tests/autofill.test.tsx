import { readFileSync, readdirSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Input } from "@/components/ui/input";
import { ListInput } from "@/components/ui/list-input";
import { Textarea } from "@/components/ui/textarea";

const all = () => screen.getAllByRole<HTMLInputElement>("textbox");

describe("Autofill", () => {
  it("is off in every field until it is asked for", () => {
    render(
      <>
        <Input label="City" />
        <Input label="Email" type="email" />
        <Textarea label="Notes" />
        <ListInput label="Stops" defaultValue={["Market"]} />
      </>,
    );
    expect(all().length).toBe(4);
    for (const field of all()) {
      expect(field.getAttribute("autocomplete")).toBe("off");
      expect(field.hasAttribute("data-1p-ignore")).toBe(true);
    }
    expect(document.activeElement).toBe(document.body);
  });

  it("works as usual once a field says what it is for", () => {
    render(<Input label="Email" autoComplete="email" />);
    expect(all()[0].getAttribute("autocomplete")).toBe("email");
    expect(all()[0].hasAttribute("data-1p-ignore")).toBe(false);
  });

  it("is set by every component that draws a field of its own", () => {
    const quiet = /type="(hidden|checkbox|radio|range|file|color)"/;
    for (const folder of ["src/components/ui", "src/components/ui/parts"])
      for (const file of readdirSync(folder).filter((name) => name.endsWith(".tsx"))) {
        const text = readFileSync(`${folder}/${file}`, "utf8");
        for (const { index } of text.matchAll(/<(input|textarea)\s/g)) {
          const tag = text.slice(index, index + 420);
          if (quiet.test(tag) || /type=\{several|one-time-code|\{\.\.\.(shared|field)\}/.test(tag)) continue;
          expect(tag, `${file} has a field that does not use autofill()`).toMatch(/^<\w+\s+\{\.\.\.autofill\(/);
        }
      }
  });
});
