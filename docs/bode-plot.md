# Bode Plot

Gain and phase over frequency, one above the other on one scale.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/bode-plot-dark.png"><img src="../.github/media/bode-plot-light.png" alt="Bode Plot" width="560"></picture>

- A frequency scale by powers of ten, with fine lines between
- One line through both plots, with both numbers
- Ranges that fit the points by themselves
- Only the gain when there is no phase

## When to use it

- **Use it when:** People design a filter or a control loop.
- **Use something else when:** It is sound for people who listen. A plain chart of the level is easier.

## Usage

```tsx
import { BodePlot } from "kazi-ui";

export function Example() {
  return (
    <BodePlot
      label="Low-pass filter, 1 kHz"
      points={Array.from({ length: 81 }, (_, index) => {
        const hertz = 10 ** (1 + index / 20);
        const ratio = hertz / 1000;
        return {
          hertz,
          gain: -10 * Math.log10(1 + ratio ** 2),
          phase: (-Math.atan(ratio) * 180) / Math.PI,
        };
      })}
    />
  );
}
```

## Examples

### Only the gain

What was measured at a few frequencies.

```tsx
<BodePlot
  label="A small speaker"
  height={120}
  points={[
    { hertz: 50, gain: -24 },
    { hertz: 100, gain: -12 },
    { hertz: 200, gain: -3 },
    { hertz: 500, gain: 0 },
    { hertz: 1000, gain: 1 },
    { hertz: 2000, gain: -1 },
    { hertz: 5000, gain: 2 },
    { hertz: 10000, gain: -2 },
    { hertz: 20000, gain: -15 },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `points` | `readonly BodePoint[]` | `[]` | The response, from low to high. |
| `label` | `string` | `"Frequency response"` | What it is of. |
| `height` | `number` | `132` | How high each plot is, in pixels. |
| `gainRange` | `readonly [number, number]` |  | The least and the most gain it shows. Left out, it fits the points. |
| `phaseRange` | `readonly [number, number]` |  | The least and the most phase it shows. |
| `empty` | `ReactNode` | `"No points yet"` | What it says without points. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `← →`: Move along the frequencies
- `Home, End`: To the lowest or the highest
- `Esc`: Put the line away

[Back to the docs](README.md)
