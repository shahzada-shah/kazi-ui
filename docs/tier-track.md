# Tier Track

The tiers of a program, what each takes and what it gives.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/tier-track-dark.png"><img src="../.github/media/tier-track-light.png" alt="Tier Track" width="560"></picture>

- How far someone is, and how much is missing to the next tier
- Press a tier to see what it takes and what it gives
- A tier can take more than points
- Every tier has the same room, whatever its points

## When to use it

- **Use it when:** People earn a place over time, in a loyalty program or a game.
- **Use something else when:** There is one goal and no tiers. Use a Progress or a Goal Tracker.

## Usage

```tsx
import { TierTrack } from "kazi-ui";

export function Example() {
  return (
    <TierTrack
      label="Member"
      value={620}
      tiers={[
        { name: "Guest", at: 0, gives: ["Book online"] },
        { name: "Regular", at: 250, gives: ["Free changes", "Early boarding"] },
        {
          name: "Captain",
          at: 1000,
          needs: [{ label: "Ten trips this year", value: "7 of 10", met: false }],
          gives: ["Lounge at both piers", "A guest travels free"],
        },
        { name: "Founder", at: 2500, gives: ["A cabin on every night boat"] },
      ]}
    />
  );
}
```

## Examples

### Only the track

For the top of an account page.

```tsx
<TierTrack
  compact
  label="Level"
  value={40}
  tiers={[
    { name: "Bronze", at: 0 },
    { name: "Silver", at: 25 },
    { name: "Gold", at: 75 },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `number` | `0` | The points someone has. |
| `tiers` | `readonly Tier[]` | `[]` | The tiers, from the lowest. The first mostly starts at 0. |
| `label` | `string` | `"Tiers"` | What the track is for. |
| `format` | `(value: number) => string` | `plain` | Writes points. |
| `labels` | `Partial<typeof words>` |  | What the small words say. |
| `compact` | `boolean` | `false` | Only the track, without what a tier takes and gives. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
