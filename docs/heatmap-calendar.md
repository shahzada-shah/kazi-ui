# Heatmap Calendar

A square for each day, darker where more happened.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/heatmap-calendar-dark.png"><img src="../.github/media/heatmap-calendar-light.png" alt="Heatmap Calendar" width="560"></picture>

- A square for each day, darker for more
- The day and its value in words, on hover and on focus
- A legend
- Gray, or in one accent

## When to use it

- **Use it when:** People look for a pattern over many days.
- **Use something else when:** The exact numbers matter. Use Table or Chart.

## Usage

```tsx
import { HeatmapCalendar } from "kazi-ui";

export function Example() {
  return (
    <HeatmapCalendar
      label="Boats that left on time"
      format={(value) => `${value} boats`}
      values={Array.from({ length: 182 }, (_, index) => ({
        day: new Date(Date.UTC(2026, 0, 1 + index)).toISOString().slice(0, 10),
        value: (index * 7 + (index % 5) * 11) % 23,
      }))}
    />
  );
}
```

## Examples

### A few weeks

Set the first and the last day, and how large a square is.

```tsx
<HeatmapCalendar
  label="Swims this month"
  from="2026-06-01"
  to="2026-06-28"
  cell={22}
  legend={["None", "Many"]}
  values={[
    { day: "2026-06-02", value: 1 },
    { day: "2026-06-05", value: 2 },
    { day: "2026-06-11", value: 4 },
    { day: "2026-06-12", value: 3 },
    { day: "2026-06-20", value: 2 },
    { day: "2026-06-27", value: 4 },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `values` | `readonly HeatDay[]` | `[]` | The days that have a value. The others count as none. |
| `from` | `string` |  | The first and the last day it shows. Left out, it shows the last half year. |
| `to` | `string` |  | The last day it shows. |
| `label` | `string` | `"Activity"` | What it shows. |
| `format` | `(value: number) => string` | `plain` | Writes the value of a day, such as `12 visits`. |
| `max` | `number` |  | The value with the darkest square. Left out, it is the largest one. |
| `cell` | `number` | `12` | How large the squares are, in pixels. |
| `legend` | `readonly [less: string, more: string]` | `["Less", "More"]` | What stands at the ends of the legend. |
| `hideLegend` | `boolean` | `false` | Leaves out the line that explains the shades. |
| `onDayPress` | `(day: string, value: number) => void` |  | Runs when someone presses a day. |
| `locale` | `string` | `"en-US"` | The language of the dates. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Arrow keys`: Go to the day before or after, or a week away
- `Home, End`: Go to the first or the last day

[Back to the docs](README.md)
