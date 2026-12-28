# Trend Line

Readings over time in a small space, with the limits they have to stay between.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/trend-line-dark.png"><img src="../.github/media/trend-line-light.png" alt="Trend Line" width="560"></picture>

- The normal range and the limits behind the line
- The part past a limit is thicker and has its color
- A gap where readings are missing, never a made-up line
- Any moment read out with the pointer or the arrow keys
- Times in any language and time zone

## When to use it

- **Use it when:** Someone has to see where a reading has been in the last hour.
- **Use something else when:** There are several series or the numbers matter most. Use a Chart. For a few pixels beside a word, use a Sparkline.

## Usage

```tsx
import { TrendLine } from "kazi-ui";

export function Example() {
  const start = Date.UTC(2027, 4, 4, 13, 0);
  const readings = [
    68, 69, 68, 70, 72, 71, 74, 78, 83, 87, 89, 86, 82, 79, 76, 74,
  ];
  const points = readings.map((value, index) => ({
    at: start + index * 240_000,
    value,
  }));

  return (
    <TrendLine
      label="Bearing temperature"
      unit="°C"
      points={points}
      normal={[60, 76]}
      limits={{ high: 85, highHigh: 95 }}
    />
  );
}
```

## Examples

### Missing readings

The sensor was silent for a while, and the line says so.

```tsx
const levels = [42, 44, 45, 47, null, null, null, 52, 53, 53, 55, 56];
const points = levels.map((value, index) => ({
  at: Date.UTC(2027, 4, 4, 9, index * 5),
  value,
}));

<TrendLine
  label="Tank level"
  unit="%"
  points={points}
  range={[0, 100]}
  limits={{ high: 80, low: 20 }}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `points` | `readonly TrendPoint[]` | `[]` | The readings, oldest first. |
| `label` | `string` | `"Trend"` | What it measures. |
| `unit` | `string` | `""` | What it is counted in, such as `°C`. |
| `limits` | `Limits` | `{}` | Where it stops being normal. The line changes color past them. |
| `normal` | `readonly [number, number]` |  | From where to where it is normal. |
| `range` | `readonly [number, number]` |  | The least and the most the plot shows. Left out, it fits the readings and the limits. |
| `height` | `number` | `96` | How high the plot is, in pixels. |
| `format` | `(value: number) => string` | `plain` | Writes a number. |
| `formatTime` | `(at: number) => string` |  | Writes a moment. |
| `timeZone` | `string` | `"UTC"` | The time zone of the times. |
| `locale` | `string` | `"en-US"` | The language of the times. |
| `words` | `Partial<Record<LimitState, string>>` |  | What the states are called. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `← →`: To the reading before or after
- `Page Up Page Down`: Ten readings at a time
- `Home End`: To the first or the last
- `Esc`: Back to the latest

[Back to the docs](README.md)
