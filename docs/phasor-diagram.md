# Phasor Diagram

Voltages and currents as arrows, each with its size and its angle.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/phasor-diagram-dark.png"><img src="../.github/media/phasor-diagram-light.png" alt="Phasor Diagram" width="560"></picture>

- A scale of its own for each unit, so volts and amperes share a circle
- A second unit is dashed
- Marks the angle between two of them
- Point at one to find it in the list
- Screen readers hear every size and angle

## When to use it

- **Use it when:** The angle between two things matters as much as their size.
- **Use something else when:** People only need the sizes. Bars are easier to compare.

## Usage

```tsx
import { PhasorDiagram } from "kazi-ui";

export function Example() {
  return (
    <PhasorDiagram
      label="A motor on one phase"
      between={["v", "i"]}
      phasors={[
        { id: "v", name: "V", size: 230, angle: 0, unit: "V" },
        { id: "i", name: "I", size: 8.2, angle: -32, unit: "A" },
      ]}
    />
  );
}
```

## Examples

### Three phases

One of them is a little weak.

```tsx
<PhasorDiagram
  label="Three phases"
  size={200}
  phasors={[
    { id: "a", name: "L1", size: 231, angle: 90, unit: "V" },
    { id: "b", name: "L2", size: 229, angle: -30, unit: "V" },
    { id: "c", name: "L3", size: 198, angle: 210, unit: "V" },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `phasors` | `readonly Phasor[]` | `[]` | The arrows, all from the middle. |
| `label` | `string` | `"Phasor diagram"` | What it is, for screen readers. |
| `size` | `number` | `240` | How large the circle is, in pixels. |
| `between` | `readonly [from: string, to: string]` |  | Marks the angle from one to another, by their ids. |
| `list` | `boolean` | `true` | Lists each one beside it, with its size and angle. |
| `empty` | `ReactNode` | `"No phasors"` | What it says without phasors. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
