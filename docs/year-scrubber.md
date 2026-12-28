# Year Scrubber

A row of lines to slide through years, taller where there is more.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/year-scrubber-dark.png"><img src="../.github/media/year-scrubber-light.png" alt="Year Scrubber" width="560"></picture>

- Slide, press or use the arrow keys
- The lines rise around the pointer
- The height of a line says how much there is
- Works for months, issues or anything in order

## When to use it

- **Use it when:** People go through years of photos, posts or issues.
- **Use something else when:** They pick an exact day. Use a Calendar.

## Usage

```tsx
import { YearScrubber } from "kazi-ui";

export function Example() {
  const counts = [12, 18, 9, 24, 31, 40, 22, 28, 46, 38, 52, 61, 35, 20, 44, 58];
  const years = counts.map((count, index) => ({
    value: String(2012 + index),
    count,
  }));

  return (
    <YearScrubber
      stops={years}
      defaultValue="2022"
      format={(count) => `${count} photos`}
    />
  );
}
```

## Examples

### Months

Without counts, all lines are the same height.

```tsx
<YearScrubber
  label="Month"
  defaultValue="May"
  stops={[
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ].map((value) => ({ value }))}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `stops` | `readonly ScrubberStop[]` | `[]` | The years, or anything else in order, oldest first. |
| `label` | `string` | `"Year"` | What it goes through. |
| `value` | `string` |  | The one it is at, when you keep it yourself. |
| `defaultValue` | `string` |  | The one it is at in the beginning. Left out, it is the last. |
| `onValueChange` | `(value: string) => void` |  | Runs with each one it comes to. |
| `format` | `(count: number) => string` | `plain` | Names what is counted, such as `(count) => count + " photos"`. |
| `height` | `number` | `48` | How high the lines may get, in pixels. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `← →`: A year back or on
- `Page Up Page Down`: Five years
- `Home End`: To the first or the last

[Back to the docs](README.md)
