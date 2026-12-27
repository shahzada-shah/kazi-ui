# Roadmap

Plans laid out over weeks or months.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/roadmap-dark.png"><img src="../.github/media/roadmap-light.png" alt="Roadmap" width="560"></picture>

- A bar for each item, over weeks or months
- The name and the dates in words
- A line for today
- The names stay while it scrolls sideways

## When to use it

- **Use it when:** People plan things that take weeks.
- **Use something else when:** Things have times on a day. Use Scheduler.

## Usage

```tsx
import { Roadmap } from "kazi-ui";

export function Example() {
  return (
    <Roadmap
      label="Summer plan"
      items={[
        {
          id: "1",
          title: "New ticket app",
          start: "2026-06-01",
          end: "2026-07-17",
          detail: "App team",
          look: "solid",
        },
        {
          id: "2",
          title: "Paint the piers",
          start: "2026-06-22",
          end: "2026-07-10",
          detail: "Harbor crew",
        },
        {
          id: "3",
          title: "Night boats",
          start: "2026-07-20",
          end: "2026-09-04",
          detail: "If the test goes well",
          look: "outline",
        },
      ]}
    />
  );
}
```

## Examples

### In weeks

Set `scale`, and the first and the last day it shows.

```tsx
<Roadmap
  scale="week"
  heading="Pier 4"
  from="2026-06-01"
  to="2026-06-28"
  items={[
    {
      id: "1",
      title: "Close the pier",
      start: "2026-06-03",
      end: "2026-06-05",
      look: "solid",
    },
    { id: "2", title: "New planks", start: "2026-06-08", end: "2026-06-19" },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `items` | `readonly RoadmapItem[]` | `[]` | The work, with the day it starts and the day it ends. |
| `scale` | `"week" \| "month"` | `"month"` | What the columns are. |
| `from` | `string` |  | The first and the last day it shows. Left out, it shows all items. |
| `to` | `string` |  | The last day it shows. |
| `label` | `string` | `"Roadmap"` | What it shows, for screen readers. |
| `heading` | `ReactNode` | `"Work"` | What stands over the names. |
| `onItemPress` | `(item: RoadmapItem) => void` |  | Runs when someone presses an item. |
| `hideToday` | `boolean` | `false` | Leaves out the line for today. |
| `empty` | `ReactNode` | `"Nothing planned yet"` | Shown without items. |
| `locale` | `string` | `"en-US"` | The language of the dates. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
