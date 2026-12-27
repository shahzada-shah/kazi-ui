# Calendar

A date picker for one day or a range. Dates can be typed too.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/calendar-dark.png"><img src="../.github/media/calendar-light.png" alt="Calendar" width="560"></picture>

- Pick one day or a range, by clicking, dragging or with the keyboard
- A card, a plain calendar, a field you can type a date into, or a strip of one week that opens into its month
- First and last day, days that are taken, and the length of a range
- Any language, week numbers, sizes, and jumping by month and year

## When to use it

- **Use it when:** Someone has to say when: a due date, a stay, or the days a report covers. Use the field in a form, and the card where the date is the main thing.
- **Use something else when:** The date is far back and people know it by heart, such as a birthday. The field still works, since they can type it, but three plain inputs do too. If only a few days are possible, show those as buttons.

## Usage

```tsx
"use client";

import { useState } from "react";
import { Calendar, type CalendarRange } from "kazi-ui";

export function Example() {
  const [range, setRange] = useState<CalendarRange>({
    from: "2026-06-24",
    to: "2026-06-30",
  });

  return (
    <Calendar mode="range" value={range} onValueChange={setRange} />
  );
}
```

## Examples

### A field you can type in

Click for the calendar, or write “6/24”, “june 24” or “24 to 30 june”. The calendar shows what it understood before you press Enter. With a name, it is sent along with its form.

```tsx
<Calendar
  variant="field"
  label="Due"
  placeholder="Try “june 24”"
  name="due"
/>
<Calendar
  variant="field"
  mode="range"
  label="Dates"
  placeholder="Try “24 to 30 june”"
/>
```

### One week

For a narrow place. Press the name of the month to see all of it.

```tsx
<Calendar variant="strip" size="small" />
```

### Rules for a stay

Three to fourteen days, none before the 4th, and never across a day that is taken.

```tsx
<Calendar
  mode="range"
  min="2026-06-04"
  minDays={3}
  maxDays={14}
  unbroken
  unavailable={(day) => taken.includes(day)}
/>
```

### Any language

Names, the first day of the week and the order of a typed date follow the locale.

```tsx
<Calendar locale="fr-FR" labels={{ today: "Aujourd’hui" }} />
<Calendar locale="ja-JP" labels={{ today: "今日" }} />
```

### Your own style

Your classes win over the built-in ones. Set --day to change how large a day is.

```tsx
<Calendar className="rounded-xl p-5" />
<Calendar className="border-transparent bg-foreground/5 [--day:2.25rem]" />
```

### Built-in looks

Or set the options every Kazi UI component has.

```tsx
<Calendar mode="range" size="small" />
<Calendar mode="range" size="small" theme="dark" corners="rounded" />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `mode` | `"single" \| "range"` |  | Pick one day, or a range from one day to another. Left out, it is one day. |
| `variant` | `"card" \| "plain" \| "field" \| "strip"` | `"card"` | A card, the same without its frame, a field that opens it and can be typed in, or a strip of one week. The title of a strip opens the whole month. |
| `value` | `CalendarValue<Mode>` |  | What is picked, as text: `"2026-06-24"`, or `{ from, to }` in range mode. |
| `defaultValue` | `CalendarValue<Mode>` |  | What is picked at the start, when you do not keep the value yourself. |
| `onValueChange` | `(value: CalendarValue<Mode>) => void` |  | Runs on every change. A range has no `to` until its second day is picked. |
| `maxDays` | `number` |  | The most days in a range. |
| `labels` | `Partial<CalendarLabels>` |  | Its own words, for another language. |
| `min` | `string` |  | The first day that can be picked. |
| `max` | `string` |  | The last day that can be picked. |
| `unavailable` | `(day: string) => boolean` |  | Days that cannot be picked. |
| `minDays` | `number` |  | The fewest days in a range. |
| `unbroken` | `boolean` | `false` | Keeps a range from running over days that cannot be picked, as for a hotel room. |
| `weekNumbers` | `boolean` | `false` | Shows the number of each week. |
| `weekStart` | `0 \| 1 \| 2 \| 3 \| 4 \| 5 \| 6` |  | The first day of the week, where 0 is Sunday. Left out, it follows the locale. |
| `locale` | `string` | `"en-US"` | The language of its names and of what a screen reader says. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large the days are. |
| `defaultMonth` | `string` |  | A day in the month to open on. Left out, it is the value, or today. |
| `onMonthChange` | `(month: string) => void` |  | Runs when another month comes up, with its first day. Use it to load what is on. |
| `label` | `string` |  | Shown above a field. |
| `placeholder` | `string` |  | Shown in an empty field. |
| `name` | `string` |  | The name of the value in a form. Both ends of a range are joined by a slash. |
| `disabled` | `boolean` | `false` | Dims it and takes no input. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `← → ↑ ↓`: Move by a day or a week
- `Home End`: Go to the first or last day of the week
- `Page Up Page Down`: Go back or ahead a month. With Shift, a year
- `Enter Space`: Pick the day
- `Backspace`: Clear what is picked
- `↓`: In a field, go to the calendar
- `Enter`: In a field, take what you typed
- `Esc`: Close the calendar

[Back to the docs](README.md)
