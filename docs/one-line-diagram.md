# One-Line Diagram

How power gets from the grid to each load, and what an open breaker cuts off.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/one-line-diagram-dark.png"><img src="../.github/media/one-line-diagram-light.png" alt="One-Line Diagram" width="560"></picture>

- Grid, generator, solar, transformer, breaker, busbar, meter, motor and load
- What has no power is dashed and gray, down to the last load
- Lays itself out from the tree
- Zoom and drag for a large one
- Scrolls sideways where there is no room

## When to use it

- **Use it when:** People have to see what feeds what.
- **Use something else when:** Loads are fed from two sides at once. This shows a tree with one source.

## Usage

```tsx
import { OneLineDiagram } from "kazi-ui";

export function Example() {
  return (
    <OneLineDiagram
      label="Power at the pier"
      open={["q3"]}
      source={{
        id: "grid",
        kind: "grid",
        name: "Grid",
        detail: "20 kV",
        feeds: [
          {
            id: "t1",
            kind: "transformer",
            name: "T1",
            detail: "630 kVA",
            feeds: [
              {
                id: "bus",
                kind: "bus",
                name: "Main bus",
                detail: "400 V",
                feeds: [
                  {
                    id: "q1",
                    kind: "breaker",
                    name: "Q1",
                    detail: "250 A",
                    feeds: [{ id: "crane", kind: "motor", name: "Crane" }],
                  },
                  {
                    id: "q2",
                    kind: "breaker",
                    name: "Q2",
                    detail: "160 A",
                    feeds: [{ id: "ramp", kind: "load", name: "Ramp" }],
                  },
                  {
                    id: "q3",
                    kind: "breaker",
                    name: "Q3",
                    detail: "63 A",
                    feeds: [{ id: "lights", kind: "load", name: "Lights" }],
                  },
                ],
              },
            ],
          },
        ],
      }}
    />
  );
}
```

## Examples

### Without a busbar

One source, a meter, and two loads.

```tsx
<OneLineDiagram
  label="Power for a cabin"
  source={{
    id: "sun",
    kind: "solar",
    name: "Panels",
    detail: "3 kW",
    feeds: [
      {
        id: "m",
        kind: "meter",
        name: "Meter",
        feeds: [
          { id: "heat", kind: "load", name: "Heater", detail: "2 kW" },
          { id: "pump", kind: "motor", name: "Pump", detail: "400 W" },
        ],
      },
    ],
  }}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `source` | `OneLineNode` |  | Where the power comes from, and all that hangs from it. |
| `open` | `readonly string[]` | `[]` | The breakers that are open. Nothing under them has power. |
| `label` | `string` | `"One-line diagram"` | What it is, for screen readers. |
| `onBreakerPress` | `(id: string) => void` |  | Runs with the id of a breaker someone pressed. |
| `zooms` | `boolean` | `false` | Lets people zoom, and drag it around. |
| `height` | `number` | `460` | How tall the frame is that it zooms in, in pixels. |
| `empty` | `ReactNode` | `"No source"` | What it says without a source. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
