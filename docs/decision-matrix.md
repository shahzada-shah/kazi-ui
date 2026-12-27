# Decision Matrix

Scores options against weighted criteria.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/decision-matrix-dark.png"><img src="../.github/media/decision-matrix-light.png" alt="Decision Matrix" width="560"></picture>

- Scores by criterion, and a total that knows what counts more
- How sure the scores are
- The best one says so in a word
- Accept one, reject all, or ask someone else
- Scrolls inside itself on a phone

## When to use it

- **Use it when:** An agent suggests something, and a person decides.
- **Use something else when:** It is a yes or a no. Use Approval Card.

## Usage

```tsx
"use client";

import { DecisionMatrix } from "kazi-ui";

export function Example() {
  return (
    <DecisionMatrix
      title="Which boat for the summer?"
      criteria={[
        { id: "seats", label: "Seats" },
        { id: "price", label: "Price", weight: 2 },
        { id: "noise", label: "Quiet" },
      ]}
      options={[
        {
          id: "aurora",
          label: "Aurora",
          hint: "120 seats, built in 2019",
          scores: { seats: 9, price: 5, noise: 7 },
          confidence: 0.86,
        },
        {
          id: "marta",
          label: "Marta",
          hint: "80 seats, electric",
          scores: { seats: 6, price: 7, noise: 10 },
          confidence: 0.72,
        },
        {
          id: "gull",
          label: "Gull",
          hint: "60 seats, for rent",
          scores: { seats: 4, price: 9, noise: 5 },
          confidence: 0.91,
        },
      ]}
      onDecide={(decision, option) => console.log(decision, option)}
    />
  );
}
```

## Examples

### Only the table

Without the buttons.

```tsx
<DecisionMatrix
  title="Two piers"
  criteria={[
    { id: "depth", label: "Depth" },
    { id: "wind", label: "Wind" },
  ]}
  options={[
    { id: "n", label: "North pier", scores: { depth: 8, wind: 4 } },
    { id: "w", label: "West pier", scores: { depth: 6, wind: 9 } },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"Options"` | What is decided. |
| `options` | `readonly Option[]` | `[]` | What can be chosen. |
| `criteria` | `readonly DecisionCriterion[]` | `[]` | What they are measured by. |
| `max` | `number` | `10` | The highest score there is. |
| `picked` | `string` |  | The option that is picked, when you keep it yourself. |
| `defaultPicked` | `string` |  | The option that is picked at the start. Left out, it is the best one. |
| `onPickedChange` | `(id: string) => void` |  | Runs when another option is picked. |
| `onDecide` | `(decision: Decision, option: string) => void` |  | Runs when someone decides. Without it, there is only the table. |
| `labels` | `Partial<typeof words>` |  | The words it uses. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

## Keyboard

- `↑ ↓`: Pick an option

[Back to the docs](README.md)
