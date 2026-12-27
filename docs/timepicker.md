# Timepicker

A field for a time of day. It reads 9:30, 930 and 9.30pm alike.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/timepicker-dark.png"><img src="../.github/media/timepicker-light.png" alt="Timepicker" width="560"></picture>

- Reads 9, 930, 9.30, 2:30 pm and 14h30
- Arrow keys go to the next quarter, or any step you set
- The earliest and the latest time
- 12 or 24 hours, after the language
- Gives and takes 14:30 as text, the same as Calendar

## When to use it

- **Use it when:** People set a time: when something starts, when to remind them.
- **Use something else when:** They pick a day too. Use Calendar for the day, with this beside it.

## Usage

```tsx
"use client";

import { Timepicker } from "kazi-ui";

export function Example() {
  return (
    <Timepicker label="Leaves at" defaultValue="09:30" onValueChange={(time) => console.log(time)} />
  );
}
```

## Examples

### 24 hours

It follows the locale, or what you say.

```tsx
<Timepicker label="Abfahrt" locale="de-DE" defaultValue="14:30" />
```

### Only some times

What is outside goes to the closest one that works.

```tsx
<Timepicker
  label="Pick it up"
  hint="We are open from 9 to 5"
  min="09:00"
  max="17:00"
  step={30}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string \| null` |  | The time as text, `"14:30"`, or null, when you keep it yourself. A Calendar writes its times the same way. |
| `defaultValue` | `string \| null` | `null` | The time at the start. |
| `onValueChange` | `(time: string \| null) => void` |  | Runs with a new time, or null once the field is empty. |
| `min` | `string` |  | The earliest time. |
| `max` | `string` |  | The latest time. |
| `step` | `number` | `15` | How many minutes an arrow key goes. |
| `locale` | `string` | `"en-US"` | Decides between 2:30 PM and 14:30. |
| `hours` | `12 \| 24` |  | Sets that yourself. |
| `end` | `ReactNode` |  | Anything at the end, such as a small button. |
| `label` | `string` |  | What goes in it. |
| `hint` | `ReactNode` |  | A line under it that helps. |
| `error` | `ReactNode` |  | What is wrong with it. It takes the place of the hint, and is read out. |
| `variant` | `"outline" \| "soft" \| "quiet"` |  | Outline and soft are for forms. Quiet has no box until someone points at it, for a title that can be edited in place. |
| `size` | `"small" \| "medium" \| "large"` |  | How large it is. Each is as tall as a button of that size. |
| `errorMotion` | `"nudge" \| "none"` |  | How it says no: a small nudge to the side when an error comes in, or nothing. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<input>` does.

## Keyboard

- `↑ ↓`: To the next step
- `Page Up, Page Down`: One hour
- `Enter`: Take what is typed
- `Esc`: Go back to the last time

[Back to the docs](README.md)
