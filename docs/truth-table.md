# Truth Table

Every way the inputs can be, and what comes out, worked out from the logic.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/truth-table-dark.png"><img src="../.github/media/truth-table-light.png" alt="Truth Table" width="560"></picture>

- Reads AND, OR, XOR, NOT, NAND, NOR and XNOR, as words or signs
- Turn inputs on and off, and their row lights up
- Several outputs in one table
- Says when it cannot read an expression

## When to use it

- **Use it when:** People learn or check a piece of logic.
- **Use something else when:** There are more than six inputs. That is 64 rows, and nobody reads them.

## Usage

```tsx
import { TruthTable } from "kazi-ui";

export function Example() {
  return (
    <TruthTable
      label="Half adder"
      defaultOn={["A"]}
      outputs={[
        { name: "Sum", when: "A XOR B" },
        { name: "Carry", when: "A AND B" },
      ]}
    />
  );
}
```

## Examples

### In words

Three inputs, and words in place of ones and zeros.

```tsx
<TruthTable
  label="When the gate opens"
  inputs={["Ticket", "Boat", "Storm"]}
  write={(on) => (on ? "Yes" : "No")}
  outputs={[{ name: "Gate", when: "Ticket AND Boat AND NOT Storm" }]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `outputs` | `readonly TruthOutput[]` | `[]` | What comes out, each with its logic. |
| `inputs` | `readonly string[]` |  | What goes in, in the order of the columns. Left out, it is what the logic names. |
| `label` | `string` | `"Truth table"` | What it is, for screen readers. |
| `on` | `readonly string[]` |  | The inputs that are on, when you keep that yourself. Their row is marked. |
| `defaultOn` | `readonly string[]` | `[]` | The inputs that are on at the start. |
| `onOnChange` | `(on: string[]) => void` |  | Runs with the inputs that are on, after a press on one. |
| `write` | `(on: boolean) => ReactNode` | `(value) => (value ? "1" : "0")` | Shows ones and zeros, or words. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Tab`: Go to an input
- `Space, Enter`: Turn it on or off

[Back to the docs](README.md)
