# Activity Rings

Progress on up to a few goals, as rings inside each other.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/activity-rings-dark.png"><img src="../.github/media/activity-rings-light.png" alt="Activity Rings" width="560"></picture>

- Two to four rings
- Names, numbers and percent beside them, never only a shade
- Any goal and any unit

## When to use it

- **Use it when:** A few goals belong to the same day or the same person.
- **Use something else when:** There is one. Use Progress, or a Gauge.

## Usage

```tsx
import { ActivityRings } from "kazi-ui";

export function Example() {
  return (
    <ActivityRings
      label="Today at the harbor"
      rings={[
        { label: "Trips", value: 18, goal: 24 },
        { label: "Seats", value: 940, goal: 1200, unit: "sold" },
        { label: "On time", value: 96 },
      ]}
    />
  );
}
```

## Examples

### Two, with the words below

For a narrow place.

```tsx
<ActivityRings
  legend="below"
  size={120}
  rings={[
    { label: "Water", value: 5, goal: 8, unit: "glasses" },
    { label: "Steps", value: 9200, goal: 8000 },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `rings` | `readonly ActivityRing[]` | `[]` | Two to four goals, the outer ring first. |
| `label` | `string` | `"Goals"` | What they are about, for screen readers. |
| `size` | `number` | `144` | How wide the rings are, in pixels. |
| `legend` | `"side" \| "below" \| "none"` | `"side"` | Where the words stand. |
| `format` | `(value: number) => string` | `written` | Writes a number. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
