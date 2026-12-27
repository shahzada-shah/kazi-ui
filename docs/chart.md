# Chart

Line, area, column and bar charts.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/chart-dark.png"><img src="../.github/media/chart-light.png" alt="Chart" width="560"></picture>

- Lines and areas for change over time, columns and bars to compare
- Up to four series, told apart by shade and dash and not by color alone
- Round numbers along the axis, and gaps where there is no number
- The same numbers as a table for screen readers
- Dots at every number, and a ring on the one under the pointer or picked with the arrow keys
- A fine grid or a field of dots behind it
- Drawn with SVG, with nothing else to install

## When to use it

- **Use it when:** The shape matters more than each number: a trend, or which one is largest.
- **Use something else when:** There is one number. Write it large. If people need the exact ones, use Table.

## Usage

```tsx
import { Chart } from "kazi-ui";

export function Example() {
  return (
    <Chart
      title="Tickets sold"
      description="Each month this year"
      labels={["Jan", "Feb", "Mar", "Apr", "May", "Jun"]}
      series={[
        { name: "Online", values: [120, 148, 210, 260, 310, 402] },
        { name: "At the pier", values: [210, 190, 220, 205, 180, 164] },
      ]}
    />
  );
}
```

## Examples

### An area

One series, with how much it is now.

```tsx
<Chart
  variant="area"
  showValues
  height={160}
  title="Seats taken"
  format={(value) => `${value}%`}
  labels={["06:00", "09:00", "12:00", "15:00", "18:00"]}
  series={[{ name: "Seats", values: [12, 64, 48, 57, 81] }]}
/>
```

### Columns

To compare a few times or groups. They start at zero.

```tsx
<Chart
  variant="column"
  title="Trips"
  labels={["Mon", "Tue", "Wed", "Thu", "Fri"]}
  series={[
    { name: "This week", values: [32, 28, 35, 41, 52] },
    { name: "Last week", values: [30, 31, 29, 38, 44] },
  ]}
/>
```

### Bars

When the names are long.

```tsx
<Chart
  variant="bar"
  showValues
  title="Where people get on"
  labels={["North pier", "Old town", "Island"]}
  series={[{ name: "People", values: [1240, 860, 410] }]}
/>
```

### A dot at every number

Point at one, or use the arrow keys, to read it. Up and down go to the other line.

```tsx
<Chart
  dots
  backdrop="grid"
  title="Tickets sold"
  labels={["Jan", "Feb", "Mar", "Apr", "May", "Jun"]}
  series={[
    { name: "Online", values: [120, 148, 210, 260, 310, 402] },
    { name: "At the pier", values: [210, 190, 220, 205, 180, 164] },
  ]}
/>
```

### A field behind it

Small dots in place of the lines across.

```tsx
<Chart
  variant="area"
  backdrop="dots"
  title="Water in the lock"
  format={(value) => `${value} m`}
  labels={["06:00", "09:00", "12:00", "15:00", "18:00", "21:00"]}
  series={[{ name: "Level", values: [2.1, 3.4, 4.6, 4.1, 2.8, 1.9] }]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `variant` | `"line" \| "area" \| "column" \| "bar"` | `"line"` | A line or an area for change over time, columns or bars to compare amounts. Bars lie down, for long names. |
| `labels` | `readonly string[]` | `[]` | What stands along the axis, such as months. |
| `series` | `readonly ChartSeries[]` | `[]` | The numbers. One series, or up to four. |
| `title` | `string` |  | What the chart shows. It is above it, and names it for screen readers. |
| `description` | `ReactNode` |  | A quieter line under the title, such as the unit or the time it covers. |
| `height` | `number` | `200` | How high it is, in pixels. Bars are as high as they need to be. |
| `format` | `(value: number) => string` | `plain` | Writes a number, such as `(value) => value + " ms"`. |
| `showValues` | `boolean` | `false` | Writes the amounts at the ends of columns and bars, or at the last point of a line. |
| `hideLegend` | `boolean` | `false` | Leaves out the names of the series. |
| `dots` | `boolean` | `false` | A dot at every number of a line or an area. The one under the pointer, or picked with the arrow keys, grows and says its number. |
| `backdrop` | `"lines" \| "grid" \| "dots"` | `"lines"` | What is behind a line, an area or columns: lines at the numbers, a fine grid, or a field of small dots. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<figure>` does.

## Keyboard

- `← →`: With dots: from number to number
- `↑ ↓`: With dots: to the other line
- `Home End`: With dots: to the first or the last

[Back to the docs](README.md)
