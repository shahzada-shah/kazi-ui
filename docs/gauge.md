# Gauge

A dial for a value between a minimum and a maximum.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/gauge-dark.png"><img src="../.github/media/gauge-light.png" alt="Gauge" width="560"></picture>

- Half a circle, or most of one
- The value in words, and the numbers at both ends
- Three sizes

## When to use it

- **Use it when:** A value has a lowest and a highest point.
- **Use something else when:** Something moves toward its end. Use Progress.

## Usage

```tsx
import { Gauge } from "kazi-ui";

export function Example() {
  return (
    <Gauge
      label="Fuel"
      value={62}
      hint="Enough for two days"
      format={(value) => `${value}%`}
    />
  );
}
```

## Examples

### Shapes and sizes

The format writes the ends too.

```tsx
<Gauge
  shape="dial"
  label="Wind"
  value={18}
  max={60}
  format={(value) => `${value} kn`}
/>
<Gauge
  size="small"
  label="Tide"
  value={2.4}
  max={4}
  format={(value) => `${value} m`}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `number` | `0` | Where it stands. |
| `min` | `number` | `0` | The least it can be. |
| `max` | `number` | `100` | The most it can be. |
| `label` | `string` | `"Level"` | What it measures. |
| `hint` | `ReactNode` |  | A quieter line under it. |
| `format` | `(value: number) => string` | `plain` | Writes the value, and the ends of the arc. |
| `shape` | `"arc" \| "dial"` | `"arc"` | Half a circle, or most of one. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `hideEnds` | `boolean` | `false` | Leaves out the numbers at the ends. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
