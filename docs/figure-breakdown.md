# Figure Breakdown

A number that opens to show how it was worked out.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/figure-breakdown-dark.png"><img src="../.github/media/figure-breakdown-light.png" alt="Figure Breakdown" width="560"></picture>

- Opens to the numbers it is made of, with the sign between them
- Each of those can open too, as deep as you like
- Marks the part that is off
- A note says where a number comes from

## When to use it

- **Use it when:** Someone will ask where the number comes from.
- **Use something else when:** The number stands on its own. Use a Stat.

## Usage

```tsx
import { FigureBreakdown } from "kazi-ui";

export function Example() {
  return (
    <FigureBreakdown
      defaultOpen
      figure={{
        label: "Effectiveness",
        value: "71%",
        note: "Line 2, this shift",
        sign: "×",
        parts: [
          {
            label: "Running",
            value: "82%",
            off: true,
            sign: "÷",
            parts: [
              { label: "Time it ran", value: "6h 34m" },
              { label: "Time it should", value: "8h 00m" },
            ],
          },
          { label: "Speed", value: "91%", note: "Against 60 a minute" },
          {
            label: "Good parts",
            value: "95%",
            sign: "÷",
            parts: [
              { label: "Good", value: "2,040" },
              { label: "Made", value: "2,147" },
            ],
          },
        ],
      }}
    />
  );
}
```

## Examples

### A sum

Any of the four signs can stand between the parts.

```tsx
<FigureBreakdown
  figure={{
    label: "Total",
    value: "$48.60",
    sign: "+",
    parts: [
      { label: "Tickets", value: "$42.00" },
      { label: "Bike", value: "$3.00" },
      { label: "Tax", value: "$3.60" },
    ],
  }}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `figure` | `BreakdownFigure` | `NOTHING` | The figure, and what it is worked out from. |
| `defaultOpen` | `boolean` | `false` | Shows its parts from the start. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
