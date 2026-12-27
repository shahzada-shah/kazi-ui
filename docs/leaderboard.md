# Leaderboard

A ranking with scores and changes in place.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/leaderboard-dark.png"><img src="../.github/media/leaderboard-light.png" alt="Leaderboard" width="560"></picture>

- It sorts the rows and works out the places
- The same value has the same place
- How far someone moved since the last time
- Your own row is marked
- The most or the least can win
- Rows glide when the numbers change
- A real table for screen readers

## When to use it

- **Use it when:** People like to see where they stand.
- **Use something else when:** The order does not matter, only the sizes. Use Bar List.

## Usage

```tsx
import { Leaderboard } from "kazi-ui";

export function Example() {
  return (
    <Leaderboard
      metric="Crossings"
      me="amira"
      rows={[
        {
          id: "jonas",
          name: "Jonas Reed",
          detail: "Night crew",
          value: 412,
          before: 2,
        },
        {
          id: "amira",
          name: "Amira Kato",
          detail: "West Bay",
          value: 398,
          before: 1,
        },
        {
          id: "noor",
          name: "Noor Haddad",
          detail: "North Pier",
          value: 371,
          before: 3,
        },
        {
          id: "luis",
          name: "Luis Ortega",
          detail: "Old Harbor",
          value: 371,
          before: null,
        },
      ]}
    />
  );
}
```

## Examples

### The lowest wins

With a value of your own writing.

```tsx
<Leaderboard
  size="small"
  lowest
  metric="Best time"
  label="Harbor swim"
  format={(value) => `${value} min`}
  rows={[
    { id: "a", name: "Tern", value: 31 },
    { id: "b", name: "Heron", value: 28 },
    { id: "c", name: "Gull", value: 34 },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `rows` | `readonly LeaderboardRow[]` | `[]` | The people or things, in any order. |
| `metric` | `string` | `"Points"` | What is counted, such as `Crossings`. |
| `label` | `string` | `"Leaderboard"` | What it ranks, for screen readers. |
| `me` | `string` |  | Which one is you. That row is marked. |
| `format` | `(value: number) => string` |  | Writes a value. |
| `lowest` | `boolean` | `false` | The lowest stands first, as for a time. |
| `maxHeight` | `string` |  | How high the list may get before it scrolls, such as `20rem`. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large the rows are. |
| `empty` | `ReactNode` | `"Nobody yet"` | What it says without rows. |
| `locale` | `string` | `"en-US"` | The language of the numbers. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
