# Series Nav

The parts of a series, which one this is, and the ones before and after.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/series-nav-dark.png"><img src="../.github/media/series-nav-light.png" alt="Series Nav" width="560"></picture>

- Says which part this is
- A check on the ones people have read
- Long series open up when asked
- Parts that are not out yet have no link
- The one before and the one after at the foot

## When to use it

- **Use it when:** Articles belong together and have an order.
- **Use something else when:** They are only about the same thing. Show Post Cards.

## Usage

```tsx
import { SeriesNav } from "kazi-ui";

export function Example() {
  return (
    <SeriesNav
      title="Learning the harbor"
      current="turn"
      read={["ropes", "tides"]}
      parts={[
        { id: "ropes", title: "Ropes and what holds them", href: "#ropes", minutes: 5 },
        { id: "tides", title: "Reading the tides", href: "#tides", minutes: 7 },
        { id: "turn", title: "How a small ferry turns", href: "#turn", minutes: 8 },
        { id: "fog", title: "Leaving in the fog", href: "#fog", minutes: 6 },
        { id: "night", title: "The night boat" },
      ]}
    />
  );
}
```

## Examples

### A long series

It shows the ones around this one first.

```tsx
<SeriesNav
  most={3}
  title="A year at the pier"
  current="5"
  parts={["January", "February", "March", "April", "May", "June", "July", "August"].map(
    (title, index) => ({
      id: String(index + 1),
      title,
      href: `#${title}`,
    }),
  )}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"In this series"` | What the series is called. |
| `parts` | `readonly SeriesPart[]` | `[]` | Its parts, in order. |
| `current` | `string` |  | The part this page is. |
| `read` | `readonly string[]` | `[]` | The parts someone has read. |
| `most` | `number` | `5` | Shows at most this many at first, around the one this page is. |
| `soon` | `string` | `"Soon"` | What a part without an address says. |
| `labels` | `{ before?: string; after?: string }` |  | What the last line leads to: the parts before and after. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<nav>` does.

[Back to the docs](README.md)
