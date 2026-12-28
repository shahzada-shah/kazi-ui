# Score Card

One game: both sides, the score and how each period went.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/score-card-dark.png"><img src="../.github/media/score-card-light.png" alt="Score Card" width="560"></picture>

- Before the start, live and over
- The winner has a mark, and is not only brighter
- Points of each period in a real table
- The score rolls when it changes
- The whole card can be a link

## When to use it

- **Use it when:** You show a game, on its own or in a grid of them.
- **Use something else when:** There are more than two sides. Use a Leaderboard.

## Usage

```tsx
import { ScoreCard } from "kazi-ui";

export function Example() {
  return (
    <ScoreCard
      state="live"
      clock="3rd 4:12"
      detail="Harbor Arena"
      sides={[
        { name: "Northside", short: "NOR", score: 61, periods: [18, 24, 19] },
        { name: "Lakeview", short: "LAK", score: 58, periods: [21, 17, 20] },
      ]}
    />
  );
}
```

## Examples

### Before and after

Before the start it shows what each side has won so far.

```tsx
<ScoreCard
  clock="Sat 7:30 PM"
  detail="Harbor Arena"
  sides={[
    { name: "Eastgate", record: "9–3" },
    { name: "Northside", record: "8–4" },
  ]}
/>
<ScoreCard
  state="over"
  clock="Fri"
  sides={[
    { name: "Lakeview", score: 88 },
    { name: "Eastgate", score: 94 },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `sides` | `readonly [ScoreSide, ScoreSide]` | `NOBODY` | The two sides. The one that travels stands first. |
| `state` | `"before" \| "live" \| "over"` | `"before"` | Whether it is still to come, on, or over. |
| `clock` | `string` |  | The clock, the day or the time it starts, such as `3rd 4:12`. |
| `detail` | `ReactNode` |  | Across from the clock, such as where it can be seen. |
| `periodNames` | `readonly string[]` |  | What the periods are called. Left out, they are counted. |
| `href` | `string` |  | Makes the whole card a link. |
| `labels` | `Partial<typeof words>` |  | The words screen readers hear. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
