# Date Time Picker

A date and a time in one field. It understands "tomorrow 9:30".

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/date-time-picker-dark.png"><img src="../.github/media/date-time-picker-light.png" alt="Date Time Picker" width="560"></picture>

- Type it the way you say it, such as tomorrow 9:30
- A calendar and a time in one panel
- The arrow keys move the time, and the day
- A first and a last moment, and days that are off
- One text for your app, written the same as in Calendar
- A label, a hint and an error, read out as they change

## When to use it

- **Use it when:** Something happens at one moment, such as a boat that leaves.
- **Use something else when:** Only the day matters, or only the time. Use Calendar or Timepicker.

## Usage

```tsx
"use client";

import { DateTimePicker } from "kazi-ui";

export function Example() {
  return (
    <DateTimePicker
      label="Leaves"
      defaultValue="2026-06-24T09:30"
      onValueChange={(leaves) => console.log(leaves)}
    />
  );
}
```

## Examples

### A first and a last moment

What is typed outside of them moves to the closest one.

```tsx
<DateTimePicker
  label="Repair"
  hint="Between June 22 and June 26."
  min="2026-06-22T08:00"
  max="2026-06-26T17:00"
  defaultValue="2026-06-23T10:00"
  className="max-w-sm"
/>
```

### Another language

The names and the clock follow it.

```tsx
<DateTimePicker
  label="Abfahrt"
  locale="de-DE"
  step={5}
  defaultValue="2026-06-24T14:35"
  className="max-w-sm"
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | What goes in it. |
| `hint` | `ReactNode` |  | A line under it that helps. |
| `error` | `ReactNode` |  | What is wrong with it. It takes the place of the hint, and is read out. |
| `variant` | `"outline" \| "soft" \| "quiet"` |  | Outline and soft are for forms. Quiet has no box until someone points at it, for a title that can be edited in place. |
| `size` | `"small" \| "medium" \| "large"` |  | How large it is. Each is as tall as a button of that size. |
| `errorMotion` | `"nudge" \| "none"` |  | How it says no: a small nudge to the side when an error comes in, or nothing. |
| `min` | `string` |  | The earliest day and time, such as `"2026-06-24T09:00"`. |
| `max` | `string` |  | The latest day and time. |
| `unavailable` | `(day: string) => boolean` |  | Days that cannot be picked. |
| `step` | `number` | `15` | How many minutes an arrow key goes. |
| `time` | `string` | `"09:00"` | The time a day gets when none is given. |
| `locale` | `string` |  | The language, which also decides between 2:30 PM and 14:30. |
| `hours` | `12 \| 24` |  | Sets that yourself. |
| `words` | `Partial<WhenWords>` |  | Its own words, for another language. |
| `value` | `string \| null` |  | The day and the time as text, `"2026-06-24T14:30"`, or null, when you keep it yourself. |
| `defaultValue` | `string \| null` | `null` | The day and the time at the start. |
| `onValueChange` | `(value: string \| null) => void` |  | Runs with a new day or time, or null once the field is empty. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<input>` does.

## Keyboard

- `↑  ↓`: One step of time
- `Page Up, Page Down`: One day
- `Alt ↓`: Open the calendar and step into it
- `Enter`: Take what was typed
- `Escape`: Close it

[Back to the docs](README.md)
