# Resistor Code

The colored bands of a resistor, from a value or to one.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/resistor-code-dark.png"><img src="../.github/media/resistor-code-light.png" alt="Resistor Code" width="560"></picture>

- Four bands or five
- Pick a band, then a color, and it reads the value
- The least and the most it may be
- Every color has its name and its number, for people who do not see it
- Only to look at, with one prop

## When to use it

- **Use it when:** People hold a resistor and want to know what it is.
- **Use something else when:** The parts are the small ones on a board. Those have numbers on them.

## Usage

```tsx
"use client";

import { ResistorCode } from "kazi-ui";

export function Example() {
  return (
    <ResistorCode defaultValue={4700} onValueChange={(ohms) => console.log(ohms)} />
  );
}
```

## Examples

### Five bands

Only to look at, for a list of parts.

```tsx
<ResistorCode readOnly bands={5} tolerance={1} value={49900} />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `number` |  | The resistance in ohms, when you keep it yourself. |
| `defaultValue` | `number` | `4700` | The resistance at the start. |
| `onValueChange` | `(ohms: number) => void` |  | Runs with the resistance after another color is picked. |
| `tolerance` | `0.1 \| 0.25 \| 0.5 \| 1 \| 2 \| 5 \| 10` | `5` | How far off it may be, in percent. |
| `bands` | `4 \| 5` | `4` | Four bands have two digits, five have three. |
| `readOnly` | `boolean` | `false` | Shows it, and lets nobody change it. |
| `colorNames` | `readonly string[]` | `named` | What the colors are called, from black to white, then gold and silver. |
| `label` | `string` | `"Resistor"` | What it is, for screen readers. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Tab`: Go to a band or a color
- `Enter, Space`: Pick it

[Back to the docs](README.md)
