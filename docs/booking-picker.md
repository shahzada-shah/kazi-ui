# Booking Picker

Pick a day, then one of its free times.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/booking-picker-dark.png"><img src="../.github/media/booking-picker-light.png" alt="Booking Picker" width="560"></picture>

- Only days with a free time can be picked
- Times that are taken stay in view, struck through
- The arrow keys go from time to time
- Says how long it takes and whose time it is
- The line at the end says what will be booked
- The button waits for your answer, and says when it did not work

## When to use it

- **Use it when:** People book a visit, a call or a table.
- **Use something else when:** Any time will do. Use Date Time Picker.

## Usage

```tsx
"use client";

import { BookingPicker } from "kazi-ui";

export function Example() {
  return (
    <BookingPicker
      title="A look at the Aurora"
      minutes={30}
      zone="Nairobi time"
      defaultValue="2026-06-24T10:30"
      days={[
        {
          day: "2026-06-23",
          times: ["09:00", "09:30", { time: "10:00", taken: true }, "13:30"],
        },
        {
          day: "2026-06-24",
          times: [
            "09:00",
            "10:30",
            "11:00",
            "14:00",
            "14:30",
            { time: "15:00", detail: "Last one" },
          ],
        },
        { day: "2026-06-26", times: ["08:30", "12:00"] },
      ]}
      onBook={(visit) => console.log(visit)}
    />
  );
}
```

## Examples

### Without a button

For a form that has one of its own.

```tsx
<BookingPicker
  title="Call with the crew"
  minutes={45}
  hours={24}
  days={[{ day: "2026-06-24", times: ["09:00", "13:00", "17:15"] }]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `days` | `readonly BookingDay[]` | `[]` | The days with times to take. All others cannot be picked. |
| `value` | `string \| null` |  | The day and time that is picked, such as `"2026-06-24T09:30"`, when you keep it yourself. |
| `defaultValue` | `string \| null` | `null` | What is picked at the start. |
| `onValueChange` | `(value: string \| null) => void` |  | Runs when a time is picked, and with nothing when the day changes. |
| `title` | `ReactNode` |  | What is booked. |
| `minutes` | `number` | `30` | How long it takes, in minutes. |
| `zone` | `string` |  | Whose time it is, such as `Nairobi time`. |
| `onBook` | `(value: string) => unknown` |  | Adds a button that books it. When it gives a promise, the button waits for it. |
| `bookLabel` | `string` | `"Book"` | What that button says. |
| `empty` | `ReactNode` | `"Nothing is free on this day"` | What it says on a day without a free time. |
| `locale` | `string` | `"en-US"` | The language of the dates. |
| `hours` | `12 \| 24` |  | Twelve hours with am and pm, or twenty-four. Left out, the language decides. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `← → ↑ ↓`: From day to day, or from time to time
- `Enter`: Pick the day
- `Tab`: On to the times

[Back to the docs](README.md)
