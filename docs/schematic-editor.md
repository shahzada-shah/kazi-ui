# Schematic Editor

Draw a circuit like in a CAD app: place symbols, wire them, and move them with the wires still on.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/schematic-editor-dark.png"><img src="../.github/media/schematic-editor-light.png" alt="Schematic Editor" width="560"></picture>

- Thirty-one symbols to drag in, with a search
- Wires that find pins, turn corners and follow a part that moves
- Zoom to the pointer, a grid that gets finer, rulers and a crosshair
- Undo, turn, mirror, copy, and select with a box
- Names and numbers by itself, and values such as 4k7
- Shows every end that is not connected

## When to use it

- **Use it when:** People draw or change a circuit in your app.
- **Use something else when:** The circuit never changes. Use Circuit Diagram.

## Usage

```tsx
import { SchematicEditor } from "kazi-ui";

export function Example() {
  return (
    <SchematicEditor
      label="Headphone amplifier"
      defaultValue={{
        parts: [
          { id: "v1", kind: "ac", at: [0, 4], turn: 90, name: "V1", value: 0.2 },
          { id: "c1", kind: "capacitor", at: [2, 3], name: "C1", value: 0.000001 },
          { id: "r1", kind: "resistor", at: [4, 4], turn: 90, name: "R1", value: 47000 },
          { id: "r2", kind: "resistor", at: [6, 1], name: "R2", value: 22000 },
          { id: "r3", kind: "resistor", at: [4, 1], name: "R3", value: 2200 },
          { id: "u1", kind: "opamp", at: [6, 2.5], name: "U1" },
          { id: "r4", kind: "resistor", at: [9, 3.5], turn: 90, name: "R4", value: 32 },
          { id: "j1", kind: "terminal", at: [10.5, 2.5], name: "OUT" },
          { id: "g1", kind: "ground", at: [0, 5] },
          { id: "g2", kind: "ground", at: [4, 5] },
          { id: "g3", kind: "ground", at: [3, 1] },
          { id: "g4", kind: "ground", at: [9, 4.5] },
        ],
        wires: [
          {
            id: "w1",
            points: [
              [0, 3],
              [1, 3],
            ],
          },
          {
            id: "w2",
            points: [
              [3, 3],
              [5, 3],
            ],
          },
          {
            id: "w3",
            points: [
              [5, 1],
              [5, 2],
            ],
          },
          {
            id: "w4",
            points: [
              [7, 1],
              [8, 1],
              [8, 2.5],
            ],
          },
          {
            id: "w5",
            points: [
              [7, 2.5],
              [10.5, 2.5],
            ],
          },
        ],
        notes: [{ id: "n1", at: [0, -0.5], text: "Headphone amplifier, gain of 11" }],
      }}
    />
  );
}
```

## Examples

### To look at

The same drawing for a page that only shows it. It still zooms and moves.

```tsx
<SchematicEditor
  readOnly
  symbols="box"
  rulers={false}
  height={320}
  label="Two resistors that share a voltage"
  defaultValue={{
    parts: [
      { id: "v", kind: "source", at: [0, 2], turn: 90, name: "V1", value: 5 },
      { id: "a", kind: "resistor", at: [3, 1], turn: 90, name: "R1", value: 10000 },
      { id: "b", kind: "resistor", at: [3, 3], turn: 90, name: "R2", value: 4700 },
      { id: "o", kind: "terminal", at: [5, 2], name: "OUT" },
      { id: "g", kind: "ground", at: [3, 4] },
    ],
    wires: [
      {
        id: "1",
        points: [
          [0, 1],
          [0, 0],
          [3, 0],
        ],
      },
      {
        id: "2",
        points: [
          [0, 3],
          [0, 4],
          [3, 4],
        ],
      },
      {
        id: "3",
        points: [
          [3, 2],
          [5, 2],
        ],
      },
    ],
  }}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `Schematic` |  | The drawing, when you keep it yourself. |
| `defaultValue` | `Schematic` |  | The drawing at the start. |
| `onValueChange` | `(value: Schematic) => void` |  | Runs on every change, with the whole drawing. |
| `label` | `string` | `"Circuit"` | What it is, for screen readers. |
| `kinds` | `readonly SchematicKind[]` |  | The symbols people can place. All of them, unless you pick. |
| `symbols` | `"box" \| "zigzag"` | `"zigzag"` | Resistors as a box, or as a zigzag. |
| `height` | `number` | `340` | How tall the drawing is, in pixels. |
| `step` | `0.5 \| 1` |  | What things snap to, in cells of the grid. |
| `rulers` | `boolean` |  | Shows rulers along the edges. |
| `readOnly` | `boolean` |  | It can be looked at, but not changed. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Arrow keys`: Move the crosshair, or what is selected
- `Enter`: Do what a click does
- `V, W, T, H`: Select, wire, note, move around
- `R, X`: Turn, mirror
- `Delete`: Remove what is selected
- `⌘Z, ⇧⌘Z`: Undo, redo
- `⌘C, ⌘V, ⌘D`: Copy, paste, duplicate
- `Plus, Minus, F`: Zoom in, zoom out, fit
- `Escape`: Put away the tool, then the selection

[Back to the docs](README.md)
