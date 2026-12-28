# Standings

A league table, with who goes on and how the last games went.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/standings-dark.png"><img src="../.github/media/standings-light.png" alt="Standings" width="560"></picture>

- Ranked by points, or by the share of games won
- A line under the ones who go on
- Marks the team someone follows
- The last games as small steps up and down, not as colors
- A real table for screen readers

## When to use it

- **Use it when:** Teams play each other over a season.
- **Use something else when:** It ranks people by one number. Use a Leaderboard.

## Usage

```tsx
import { Standings } from "kazi-ui";

export function Example() {
  return (
    <Standings
      label="Eastern division"
      cut={2}
      cutLabel="To the finals"
      me="north"
      rows={[
        {
          id: "east",
          name: "Eastgate",
          won: 10,
          lost: 3,
          form: ["won", "won", "lost", "won", "won"],
        },
        {
          id: "north",
          name: "Northside",
          won: 8,
          lost: 5,
          form: ["lost", "won", "won", "lost", "won"],
        },
        {
          id: "lake",
          name: "Lakeview",
          won: 7,
          lost: 6,
          form: ["won", "lost", "lost", "won", "lost"],
        },
        {
          id: "mill",
          name: "Millbrook",
          won: 2,
          lost: 11,
          form: ["lost", "lost", "won", "lost", "lost"],
        },
      ]}
    />
  );
}
```

## Examples

### With draws and points

It ranks by points as soon as there are some.

```tsx
<Standings
  label="Group B"
  rows={[
    { id: "a", name: "Harbor", won: 2, drawn: 1, lost: 0, points: 7 },
    { id: "b", name: "Hillside", won: 1, drawn: 2, lost: 0, points: 5 },
    { id: "c", name: "Riverton", won: 0, drawn: 1, lost: 2, points: 1 },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `rows` | `readonly StandingsRow[]` | `[]` | The teams, in any order. |
| `label` | `string` | `"Standings"` | What it ranks, such as `Eastern division`. |
| `cut` | `number` |  | Draws a line under this many, such as who goes on to the finals. |
| `cutLabel` | `string` |  | What the line means. |
| `me` | `string` |  | The one to mark, such as the team someone follows. |
| `labels` | `Partial<typeof words>` |  | What the columns are called. |
| `empty` | `ReactNode` | `"No games yet"` | What it says without teams. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
