# Oscilloscope

Signals over time on a grid, with volts and seconds for each square.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/oscilloscope-dark.png"><img src="../.github/media/oscilloscope-light.png" alt="Oscilloscope" width="560"></picture>

- From a function, or from samples
- Volts for each square, and an offset, for every channel
- Point at it to read all channels at one moment
- Buttons for the time and the height of a division
- Channels are told apart by their line, not by color

## When to use it

- **Use it when:** People look at the shape of a signal.
- **Use something else when:** The numbers are minutes or days apart. A Trend Line reads better.

## Usage

```tsx
import { Oscilloscope } from "kazi-ui";

export function Example() {
  return (
    <Oscilloscope
      controls
      timePerDivision={0.002}
      channels={[
        {
          id: "in",
          name: "Input",
          perDivision: 2,
          offset: 1.5,
          signal: (t) => 4 * Math.sin(2 * Math.PI * 100 * t),
        },
        {
          id: "out",
          name: "Output",
          perDivision: 2,
          offset: -2,
          signal: (t) => (Math.sin(2 * Math.PI * 100 * t) > 0 ? 3.3 : 0),
        },
      ]}
    />
  );
}
```

## Examples

### From samples

What was measured, spread over the width of the screen.

```tsx
<Oscilloscope
  rows={4}
  height={150}
  timePerDivision={0.1}
  channels={[
    {
      id: "step",
      name: "Step",
      perDivision: 1,
      offset: -1.5,
      samples: [0, 0, 0, 1.9, 2.9, 2.3, 1.7, 1.9, 2.15, 2.05, 1.97, 2, 2, 2, 2],
    },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `channels` | `readonly ScopeChannel[]` | `[]` | What is on the screen. More than three are hard to tell apart. |
| `timePerDivision` | `number` | `0.001` | How long one division lasts, in seconds. |
| `controls` | `boolean` | `false` | Buttons for the time and the height of a division, as on the real thing. |
| `columns` | `number` | `10` | How many divisions it is wide. |
| `rows` | `number` | `8` | How many divisions it is high. |
| `height` | `number` | `240` | How high the screen is, in pixels. |
| `label` | `string` | `"Oscilloscope"` | What it is, for screen readers. |
| `empty` | `ReactNode` | `"No signal"` | What it says without channels. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `← →`: Move along the signal
- `Home, End`: To the start or the end
- `Esc`: Put the line away

[Back to the docs](README.md)
