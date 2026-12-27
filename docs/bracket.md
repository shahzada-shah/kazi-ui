# Bracket

A tournament tree with scores and winners.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/bracket-dark.png"><img src="../.github/media/bracket-light.png" alt="Bracket" width="560"></picture>

- Rounds beside each other, joined by thin lines
- The winner has a check, and screen readers hear it
- Someone who is not known yet

## When to use it

- **Use it when:** Two meet, and one of them goes on.
- **Use something else when:** Everyone plays everyone. Use Table.

## Usage

```tsx
import { Bracket } from "kazi-ui";

export function Example() {
  return (
    <Bracket
      label="Rowing cup"
      rounds={[
        {
          name: "First round",
          matches: [
            {
              id: "1",
              sides: [
                { name: "North pier", score: 3 },
                { name: "Old harbor", score: 1 },
              ],
              winner: 0,
            },
            {
              id: "2",
              sides: [
                { name: "Lighthouse", score: 2 },
                { name: "Market", score: 4 },
              ],
              winner: 1,
            },
            {
              id: "3",
              sides: [
                { name: "Long beach", score: 5 },
                { name: "Island", score: 2 },
              ],
              winner: 0,
            },
            {
              id: "4",
              sides: [
                { name: "River", score: 0 },
                { name: "West bay", score: 2 },
              ],
              winner: 1,
            },
          ],
        },
        {
          name: "Second round",
          matches: [
            {
              id: "5",
              sides: [
                { name: "North pier", score: 2 },
                { name: "Market", score: 3 },
              ],
              winner: 1,
            },
            { id: "6", sides: [{ name: "Long beach" }, { name: "West bay" }] },
          ],
        },
        { name: "Final", matches: [{ id: "7", sides: [{ name: "Market" }] }] },
      ]}
    />
  );
}
```

## Examples

### One match

It also works for a single one.

```tsx
<Bracket
  rounds={[
    {
      name: "Final",
      matches: [
        {
          id: "1",
          sides: [
            { name: "Market", score: 1 },
            { name: "West bay", score: 0 },
          ],
          winner: 0,
        },
      ],
    },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `rounds` | `readonly BracketRound[]` | `[]` | The rounds, the first one first. Two matches lead to one in the next round. |
| `label` | `string` | `"Bracket"` | What it is, for screen readers. |
| `openLabel` | `string` | `"Not known yet"` | Stands for someone who is not known yet. |
| `winnerLabel` | `string` | `"Winner"` | What screen readers hear for the one who won. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
