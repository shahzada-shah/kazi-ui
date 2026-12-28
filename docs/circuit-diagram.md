# Circuit Diagram

A schematic drawn from a list of parts, with their names and values.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/circuit-diagram-dark.png"><img src="../.github/media/circuit-diagram-light.png" alt="Circuit Diagram" width="560"></picture>

- Sixteen kinds of parts, from a resistor to a motor
- A dot where three wires meet, all by itself
- Resistors as a zigzag or as a box
- Zoom and drag for a large one
- Values written the way engineers do
- Screen readers get the list of parts

## When to use it

- **Use it when:** A page explains how something is wired.
- **Use something else when:** It is a drawing for a board house. Export that from the tool it was made in.

## Usage

```tsx
import { CircuitDiagram } from "kazi-ui";

export function Example() {
  return (
    <CircuitDiagram
      label="A light with a switch"
      closed={["s1"]}
      live={["s1", "r1", "d1", "w2"]}
      parts={[
        { id: "b1", kind: "battery", from: [0, 0], to: [0, 2], name: "B1", value: 9, side: "start" },
        { id: "s1", kind: "switch", from: [0, 0], to: [2, 0], name: "S1" },
        { id: "r1", kind: "resistor", from: [2, 0], to: [4, 0], name: "R1", value: 330 },
        { id: "d1", kind: "led", from: [4, 0], to: [4, 2], name: "D1" },
        { id: "c1", kind: "capacitor", from: [6, 0], to: [6, 2], name: "C1", value: 0.0001 },
        { id: "w1", kind: "wire", from: [4, 0], to: [6, 0] },
        { id: "w2", kind: "wire", from: [4, 2], to: [0, 2] },
        { id: "w3", kind: "wire", from: [4, 2], to: [6, 2] },
        { id: "g", kind: "ground", from: [4, 2] },
      ]}
    />
  );
}
```

## Examples

### Zoom

For a large one. Drag to move around, or pinch.

```tsx
<CircuitDiagram
  zooms
  label="A light with a switch"
  closed={["s1"]}
  live={["s1", "r1", "d1", "w2"]}
  parts={[
    { id: "b1", kind: "battery", from: [0, 0], to: [0, 2], name: "B1", value: 9, side: "start" },
    { id: "s1", kind: "switch", from: [0, 0], to: [2, 0], name: "S1" },
    { id: "r1", kind: "resistor", from: [2, 0], to: [4, 0], name: "R1", value: 330 },
    { id: "d1", kind: "led", from: [4, 0], to: [4, 2], name: "D1" },
    { id: "c1", kind: "capacitor", from: [6, 0], to: [6, 2], name: "C1", value: 0.0001 },
    { id: "w1", kind: "wire", from: [4, 0], to: [6, 0] },
    { id: "w2", kind: "wire", from: [4, 2], to: [0, 2] },
    { id: "w3", kind: "wire", from: [4, 2], to: [6, 2] },
    { id: "g", kind: "ground", from: [4, 2] },
  ]}
/>
```

### Boxes

Resistors as they are drawn outside of America, and a closed switch.

```tsx
<CircuitDiagram
  symbols="box"
  closed={["s1"]}
  label="Two resistors that share a voltage"
  parts={[
    { id: "v", kind: "source", from: [0, 0], to: [0, 4], name: "V1", value: 5, side: "start" },
    { id: "s1", kind: "switch", from: [0, 0], to: [3, 0], name: "S1" },
    { id: "r1", kind: "resistor", from: [3, 0], to: [3, 2], name: "R1", value: 10000 },
    { id: "r2", kind: "resistor", from: [3, 2], to: [3, 4], name: "R2", value: 4700 },
    { id: "m", kind: "voltmeter", from: [6, 2], to: [6, 4], name: "Out" },
    { id: "w1", kind: "wire", from: [3, 2], to: [6, 2] },
    { id: "w2", kind: "wire", from: [0, 4], to: [3, 4] },
    { id: "w3", kind: "wire", from: [3, 4], to: [6, 4] },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `parts` | `readonly CircuitPart[]` | `[]` | The parts and the wires between them. Those that meet at a place are connected. |
| `closed` | `readonly string[]` | `[]` | The switches that are closed. |
| `live` | `readonly string[]` | `[]` | The parts and wires with current in them. Dots run along each, from its start to its end. |
| `label` | `string` | `"Circuit"` | What it is, for screen readers. |
| `cell` | `number` | `48` | How wide a cell of the grid is, in pixels. |
| `symbols` | `"box" \| "zigzag"` | `"zigzag"` | Resistors as a box, or as a zigzag. |
| `onPartPress` | `(id: string) => void` |  | Runs with the id of a part someone pressed. |
| `zooms` | `boolean` | `false` | Lets people zoom, and drag it around. |
| `height` | `number` | `340` | How tall the frame is that it zooms in, in pixels. |
| `empty` | `ReactNode` | `"No parts"` | What it says without parts. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Tab`: Go to a part that can be pressed
- `Enter, Space`: Press it

[Back to the docs](README.md)
