# Uptime Bars

One bar per day that shows whether a service was up.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/uptime-bars-dark.png"><img src="../.github/media/uptime-bars-light.png" alt="Uptime Bars" width="560"></picture>

- A thin bar for each day
- Four states, told apart by height too
- The day and what happened, in words
- A figure for all of it

## When to use it

- **Use it when:** People ask whether they can count on it.
- **Use something else when:** Days have many values. Use Heatmap Calendar.

## Usage

```tsx
import { UptimeBars } from "kazi-ui";

export function Example() {
  return (
    <UptimeBars
      label="Ticket shop"
      figure="99.94%"
      days={Array.from({ length: 45 }, (_, index) => ({
        day: new Date(Date.UTC(2026, 4, 11 + index)).toISOString().slice(0, 10),
        status:
          index === 17 ? "down" : index === 18 || index === 33 ? "partial" : "up",
        note: index === 17 ? "power cut" : undefined,
      }))}
    />
  );
}
```

## Examples

### A week, in your own words

A day can be any words. Without a figure it counts the good days.

```tsx
<UptimeBars
  label="Bay line"
  height={24}
  className="max-w-xs"
  words={{ up: "On time", partial: "Late", down: "Did not run" }}
  days={[
    { day: "Mon", status: "up" },
    { day: "Tue", status: "up" },
    { day: "Wed", status: "partial", note: "fog" },
    { day: "Thu", status: "up" },
    { day: "Fri", status: "down", note: "storm" },
    { day: "Sat", status: "up" },
    { day: "Sun", status: "unknown" },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `days` | `readonly UptimeDay[]` | `[]` | The days, oldest first. |
| `label` | `string` | `"Service"` | What is watched. |
| `figure` | `ReactNode` |  | The figure across from its name, such as `99.98%`. Left out, it counts the days without trouble. |
| `words` | `Partial<Record<UptimeDay["status"], string>>` |  | What the four states are called. |
| `height` | `number` | `32` | How high the bars are, in pixels. |
| `locale` | `string` | `"en-US"` | The language of the dates. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Arrow keys`: Go from day to day
- `Home, End`: Go to the first or the last day

[Back to the docs](README.md)
