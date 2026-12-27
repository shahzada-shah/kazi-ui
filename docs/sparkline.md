# Sparkline

A tiny line chart to put beside a number.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/sparkline-dark.png"><img src="../.github/media/sparkline-light.png" alt="Sparkline" width="560"></picture>

- A line, a line with a fill, or thin bars
- Fits in a sentence, a table or a card
- A whole sentence for screen readers

## When to use it

- **Use it when:** The direction matters more than the numbers.
- **Use something else when:** People read values from it. Use Chart.

## Usage

```tsx
import { Sparkline } from "kazi-ui";

export function Example() {
  return (
    <Sparkline label="Passengers" values={[12, 18, 14, 22, 26, 24, 31]} />
  );
}
```

## Examples

### Three kinds

Each one says its first, last, lowest and highest number to a screen reader.

```tsx
<Sparkline label="Visits" values={[4, 6, 5, 9, 8, 12, 11, 15]} />
<Sparkline
  variant="area"
  label="Visits"
  values={[4, 6, 5, 9, 8, 12, 11, 15]}
/>
<Sparkline
  variant="bar"
  label="Visits"
  values={[4, 6, 5, 9, 8, 12, 11, 15]}
/>
```

### In a sentence

It lines up with the words around it.

```tsx
<p className="text-sm">
  The bay line grows{" "}
  <Sparkline
    width={56}
    height={16}
    label="Bay line"
    values={[3, 4, 4, 6, 7, 9]}
  />{" "}
  every week.
</p>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `values` | `readonly number[]` | `[]` | The numbers, oldest first. |
| `variant` | `"line" \| "area" \| "bar"` | `"line"` | A line, a line with a fill, or thin bars. |
| `label` | `string` | `"Trend"` | What it shows. A screen reader hears it before the numbers. |
| `summary` | `string` |  | The whole sentence a screen reader hears, in place of the built-in one. |
| `format` | `(value: number) => string` | `plain` | Writes a number. |
| `last` | `boolean` | `true` | A dot at the last point of a line. |
| `width` | `number` | `96` | Its size, in pixels. |
| `height` | `number` | `28` | How high it is, in pixels. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<span>` does.

[Back to the docs](README.md)
