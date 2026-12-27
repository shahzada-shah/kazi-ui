# Subscription Calendar

A month with subscriptions on the days they renew.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/subscription-calendar-dark.png"><img src="../.github/media/subscription-calendar-light.png" alt="Subscription Calendar" width="560"></picture>

- Works out the days from the first one, for each week, month or year
- The 31st becomes the last day in a shorter month
- What the month costs, on top
- Press a day to see what is paid and how often
- The arrow keys go from day to day, and on to the next month
- Pictures, icons, or the first letters

## When to use it

- **Use it when:** People pay for several things again and again.
- **Use something else when:** They want to see meetings and times. Use Scheduler.

## Usage

```tsx
import { SubscriptionCalendar } from "kazi-ui";

export function Example() {
  return (
    <SubscriptionCalendar
      defaultMonth="2026-06-01"
      items={[
        {
          id: "radio",
          name: "Harbor Radio",
          price: 9,
          since: "2026-01-04",
          category: "Music",
        },
        {
          id: "charts",
          name: "Sea Charts",
          price: 24,
          since: "2025-11-12",
          category: "Work",
        },
        {
          id: "weather",
          name: "Weather Desk",
          price: 3,
          since: "2026-05-05",
          every: "week",
          category: "Work",
        },
        {
          id: "berth",
          name: "Berth 12",
          price: 310,
          since: "2025-06-26",
          every: "year",
          category: "Boat",
        },
      ]}
    />
  );
}
```

## Examples

### Another currency and language

The dates and the amounts follow.

```tsx
<SubscriptionCalendar
  locale="de-DE"
  currency="EUR"
  label="Abos"
  totalLabel="Diesen Monat"
  defaultMonth="2026-06-01"
  items={[
    { id: "radio", name: "Hafenradio", price: 8.5, since: "2026-01-30" },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `items` | `readonly Item[]` | `[]` | What is paid again and again. |
| `month` | `string` |  | A day in the month it shows, when you keep it yourself. |
| `defaultMonth` | `string` |  | A day in the month it starts with. Left out, it is this month. |
| `onMonthChange` | `(month: string) => void` |  | Runs with the first day of another month. |
| `label` | `string` | `"Subscriptions"` | What it is, for screen readers. |
| `totalLabel` | `string` | `"This month"` | What stands before the sum of the month. |
| `currency` | `string` | `"USD"` | The currency, such as `USD`. |
| `locale` | `string` | `"en-US"` | The language of the dates and amounts. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `← → ↑ ↓`: From day to day
- `Page Up, Page Down`: The month before, or after
- `Home, End`: The start and the end of the week
- `Enter`: See what is paid that day
- `Escape`: Close it

[Back to the docs](README.md)
