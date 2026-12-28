# Score Breakdown

A score, and how much each part of it counts.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/score-breakdown-dark.png"><img src="../.github/media/score-breakdown-light.png" alt="Score Breakdown" width="560"></picture>

- Each part is as wide as it counts, and as full as it did well
- Adds up the score for you
- Point at a part to find it in the list, and the other way around
- Only the bar, for a small place

## When to use it

- **Use it when:** A score is made of parts that do not count the same.
- **Use something else when:** The parts are shares of a whole. Use a Meter Group.

## Usage

```tsx
import { ScoreBreakdown } from "kazi-ui";

export function Example() {
  return (
    <ScoreBreakdown
      label="Listing"
      parts={[
        {
          label: "Photos",
          value: 0.9,
          weight: 4,
          note: "Nine of ten are sharp and well lit",
        },
        {
          label: "Description",
          value: 0.55,
          weight: 3,
          note: "Says nothing about parking",
        },
        { label: "Answers in time", value: 1, weight: 2 },
        { label: "Price", value: 0.7, weight: 1 },
      ]}
    />
  );
}
```

## Examples

### Only the bar

The list is still there for screen readers.

```tsx
<ScoreBreakdown
  compact
  label="Fit"
  outOf={10}
  parts={[
    { label: "Skills", value: 0.8, weight: 5 },
    { label: "Place", value: 1, weight: 2 },
    { label: "Start", value: 0.5, weight: 1 },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `parts` | `readonly ScorePart[]` | `[]` | What the score is made of. |
| `label` | `string` | `"Score"` | What it is the score of. |
| `outOf` | `number` | `100` | The most it can be. |
| `format` | `(value: number) => string` | `plain` | Writes the score, and the points of a part. |
| `compact` | `boolean` | `false` | Only the bar and the score, without the list. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
