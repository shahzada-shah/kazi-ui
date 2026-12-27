# Plan Matrix

Compares pricing plans feature by feature.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/plan-matrix-dark.png"><img src="../.github/media/plan-matrix-light.png" alt="Plan Matrix" width="560"></picture>

- Prices by the month or by the year
- Rows in groups
- Yes and no as signs, with words for screen readers
- One plan at a time on a phone

## When to use it

- **Use it when:** People choose between two to four plans.
- **Use something else when:** You compare products by photo and price. Use Card.

## Usage

```tsx
import { Button, PlanMatrix } from "kazi-ui";

export function Example() {
  return (
    <PlanMatrix
      plans={[
        {
          id: "day",
          name: "Day",
          price: { monthly: "$12", yearly: "$9" },
          per: "a month",
          action: (
            <Button size="small" variant="soft">
              Choose Day
            </Button>
          ),
        },
        {
          id: "crew",
          name: "Crew",
          mark: "Most picked",
          price: { monthly: "$32", yearly: "$26" },
          per: "a month",
          action: <Button size="small">Choose Crew</Button>,
        },
      ]}
      groups={[
        {
          label: "Trips",
          rows: [
            {
              label: "Trips a month",
              values: { day: 20, crew: "As many as you like" },
            },
            { label: "Bikes on board", values: { day: false, crew: true } },
          ],
        },
        {
          label: "Help",
          rows: [
            { label: "Help by mail", values: { day: true, crew: true } },
            {
              label: "Help by phone",
              hint: "From 7:00 to 21:00",
              values: { day: false, crew: true },
            },
          ],
        },
      ]}
    />
  );
}
```

## Examples

### Without prices

Only what is in them.

```tsx
<PlanMatrix
  label="Boats"
  plans={[
    { id: "a", name: "Aurora" },
    { id: "m", name: "Marta" },
  ]}
  groups={[
    {
      rows: [
        { label: "Seats", values: { a: 120, m: 80 } },
        { label: "Kitchen", values: { a: true, m: false } },
      ],
    },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `plans` | `readonly ComparePlan[]` | `[]` | What people can choose from. |
| `groups` | `readonly PlanGroup[]` | `[]` | What they have, sorted into groups. |
| `billing` | `"monthly" \| "yearly"` |  | Pay by the month or by the year, when you keep it yourself. |
| `defaultBilling` | `"monthly" \| "yearly"` | `"monthly"` | What it is at the start. |
| `onBillingChange` | `(billing: "monthly" \| "yearly") => void` |  | Runs when it changes. |
| `label` | `string` | `"Compare plans"` | What the table is about, for screen readers. |
| `labels` | `Partial<typeof words>` |  | The words it uses. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `← →`: By the month, or by the year

[Back to the docs](README.md)
