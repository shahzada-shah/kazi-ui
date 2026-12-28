# Drawing Viewer

A drawing to scale that people zoom into, point at and read lengths from.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/drawing-viewer-dark.png"><img src="../.github/media/drawing-viewer-light.png" alt="Drawing Viewer" width="560"></picture>

- Lines, boxes, circles, arcs, text and dimensions
- Zoom to the pointer, rulers, and where the pointer is in real units
- Dimensions keep their size when you zoom
- Point at a part to see what it is
- Screen readers get the names and the lengths

## When to use it

- **Use it when:** A page shows a plate, a panel or a room at its real size.
- **Use something else when:** People draw the circuit themselves. Use Schematic Editor.

## Usage

```tsx
import { DrawingViewer } from "kazi-ui";

export function Example() {
  return (
    <DrawingViewer
      title="Cabinet C2, mounting plate"
      height={560}
      shapes={[
        { kind: "box", at: [0, 0], size: [600, 800], round: 6 },
        { kind: "circle", at: [20, 20], radius: 5, marked: true },
        { kind: "circle", at: [580, 20], radius: 5, marked: true },
        { kind: "circle", at: [20, 780], radius: 5, marked: true },
        { kind: "circle", at: [580, 780], radius: 5, marked: true },
        {
          kind: "box",
          at: [40, 50],
          size: [520, 60],
          name: "Cable duct",
          detail: "60 by 80, slotted",
          layer: "ducts",
        },
        {
          kind: "box",
          at: [40, 270],
          size: [520, 60],
          name: "Cable duct",
          detail: "60 by 80, slotted",
          layer: "ducts",
        },
        {
          kind: "box",
          at: [40, 520],
          size: [520, 60],
          name: "Cable duct",
          detail: "60 by 80, slotted",
          layer: "ducts",
        },
        { kind: "box", at: [60, 172], size: [480, 35], quiet: true, layer: "rails" },
        { kind: "box", at: [60, 407], size: [480, 35], quiet: true, layer: "rails" },
        { kind: "box", at: [60, 657], size: [480, 35], quiet: true, layer: "rails" },
        {
          kind: "box",
          at: [80, 145],
          size: [90, 90],
          name: "Q1, main switch",
          detail: "63 A, 3 poles",
          layer: "parts",
        },
        {
          kind: "box",
          at: [190, 145],
          size: [54, 90],
          name: "F1",
          detail: "16 A, 3 poles",
          layer: "parts",
        },
        {
          kind: "box",
          at: [250, 145],
          size: [54, 90],
          name: "F2",
          detail: "16 A, 3 poles",
          layer: "parts",
        },
        {
          kind: "box",
          at: [350, 135],
          size: [160, 110],
          name: "T1, power supply",
          detail: "24 V, 10 A",
          layer: "parts",
        },
        {
          kind: "box",
          at: [80, 360],
          size: [130, 130],
          name: "A1, controller",
          detail: "16 inputs, 16 outputs",
          layer: "parts",
        },
        {
          kind: "box",
          at: [216, 360],
          size: [50, 130],
          name: "A2, inputs",
          detail: "32 inputs",
          layer: "parts",
        },
        {
          kind: "box",
          at: [272, 360],
          size: [50, 130],
          name: "A3, outputs",
          detail: "32 outputs",
          layer: "parts",
        },
        {
          kind: "box",
          at: [360, 380],
          size: [45, 90],
          name: "K1",
          detail: "Contactor, 9 A",
          layer: "parts",
        },
        {
          kind: "box",
          at: [411, 380],
          size: [45, 90],
          name: "K2",
          detail: "Contactor, 9 A",
          layer: "parts",
        },
        {
          kind: "box",
          at: [462, 380],
          size: [45, 90],
          name: "K3",
          detail: "Contactor, 9 A",
          layer: "parts",
        },
        {
          kind: "box",
          at: [80, 640],
          size: [420, 70],
          name: "X1, terminals",
          detail: "80 of them, 2.5 mm²",
          layer: "parts",
        },
        { kind: "text", at: [125, 195], text: "Q1", align: "middle", size: 20, layer: "parts" },
        { kind: "text", at: [430, 197], text: "T1", align: "middle", size: 20, layer: "parts" },
        { kind: "text", at: [145, 432], text: "A1", align: "middle", size: 20, layer: "parts" },
        { kind: "text", at: [217, 196], text: "F1", align: "middle", size: 18, layer: "parts" },
        { kind: "text", at: [277, 196], text: "F2", align: "middle", size: 18, layer: "parts" },
        { kind: "text", at: [241, 431], text: "A2", align: "middle", size: 18, layer: "parts" },
        { kind: "text", at: [297, 431], text: "A3", align: "middle", size: 18, layer: "parts" },
        { kind: "text", at: [382.5, 431], text: "K1", align: "middle", size: 18, layer: "parts" },
        { kind: "text", at: [433.5, 431], text: "K2", align: "middle", size: 18, layer: "parts" },
        { kind: "text", at: [484.5, 431], text: "K3", align: "middle", size: 18, layer: "parts" },
        { kind: "text", at: [290, 682], text: "X1", align: "middle", size: 20, layer: "parts" },
        { kind: "dimension", from: [0, 0], to: [600, 0], offset: 50, layer: "sizes" },
        { kind: "dimension", from: [0, 800], to: [0, 0], offset: 50, layer: "sizes" },
        { kind: "dimension", from: [600, 50], to: [600, 270], offset: 40, layer: "sizes" },
        { kind: "dimension", from: [600, 270], to: [600, 520], offset: 40, layer: "sizes" },
      ]}
    />
  );
}
```

## Examples

### A part

Without rulers and grid. Dashes stand for what is behind.

```tsx
<DrawingViewer
  title="Hinge plate, 3 mm steel"
  rulers={false}
  grid={false}
  height={320}
  shapes={[
    {
      kind: "line",
      closed: true,
      points: [
        [0, 0],
        [80, 0],
        [110, 25],
        [110, 55],
        [80, 80],
        [0, 80],
      ],
    },
    { kind: "circle", at: [20, 20], radius: 5, marked: true },
    { kind: "circle", at: [20, 60], radius: 5, marked: true },
    { kind: "circle", at: [80, 40], radius: 14, marked: true },
    {
      kind: "line",
      points: [
        [45, 0],
        [45, 80],
      ],
      dashed: true,
      quiet: true,
    },
    { kind: "dimension", from: [0, 0], to: [80, 0], offset: 14 },
    { kind: "dimension", from: [0, 80], to: [0, 0], offset: 14 },
    { kind: "dimension", from: [20, 60], to: [80, 60], offset: -34 },
    { kind: "text", at: [97, 31], text: "Ø 28" },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `shapes` | `readonly DrawingShape[]` | `[]` | What is drawn, from the back to the front. |
| `unit` | `string` | `"mm"` | What one stands for. |
| `title` | `string` | `"Drawing"` | What it is. |
| `height` | `number` | `440` | How tall the drawing is, in pixels. |
| `rulers` | `boolean` | `true` | Shows rulers along the edges. |
| `grid` | `boolean` | `true` | Shows the grid. |
| `onShapeSelect` | `(id: string \| null) => void` |  | Runs with the id of a shape someone picked, or nothing. |
| `empty` | `ReactNode` | `"Nothing is drawn"` | What it says without shapes. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Arrow keys`: Move the crosshair
- `Enter`: Pick what is there
- `Plus, Minus, F`: Zoom in, zoom out, fit
- `Escape`: Let go

[Back to the docs](README.md)
