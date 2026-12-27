# Trace Waterfall

The timed steps of a request, nested and on a shared time axis.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/trace-waterfall-dark.png"><img src="../.github/media/trace-waterfall-light.png" alt="Trace Waterfall" width="560"></picture>

- Every row on the same scale
- What ran inside something stands under it
- Times in milliseconds or seconds
- A real table for screen readers

## When to use it

- **Use it when:** Something was slow, and you want to know why.
- **Use something else when:** It is a plan for days or months. Use Roadmap.

## Usage

```tsx
import { TraceWaterfall } from "kazi-ui";

export function Example() {
  return (
    <TraceWaterfall
      spans={[
        {
          id: "1",
          name: "GET /departures",
          start: 0,
          duration: 420,
          children: [
            { id: "2", name: "Check the ticket", start: 12, duration: 60 },
            {
              id: "3",
              name: "Read the timetable",
              start: 80,
              duration: 250,
              children: [
                { id: "4", name: "Ask the database", start: 96, duration: 190 },
              ],
            },
            { id: "5", name: "Write the answer", start: 340, duration: 70 },
          ],
        },
      ]}
    />
  );
}
```

## Examples

### Without the panel

Write the times your own way.

```tsx
<TraceWaterfall
  variant="plain"
  format={(time) => (time / 1000).toFixed(1) + "s"}
  spans={[
    { id: "a", name: "Load", start: 0, duration: 900 },
    { id: "b", name: "Draw", start: 900, duration: 1400 },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `spans` | `readonly Span[]` |  | What ran, in order. |
| `label` | `string` | `"Trace"` | What it is, for screen readers. |
| `format` | `(milliseconds: number) => string` | `write` | Writes a time. |
| `labels` | `{ name?: string; time?: string; duration?: string }` |  | What stands over the columns. |
| `variant` | `"card" \| "plain"` | `"card"` | A panel with a line around it, or only the rows. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
