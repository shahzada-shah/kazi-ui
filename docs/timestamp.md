# Timestamp

A time such as "5 minutes ago", with the exact date in a note.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/timestamp-dark.png"><img src="../.github/media/timestamp-light.png" alt="Timestamp" width="560"></picture>

- How long ago, or the date
- The first for a week, and then the second, by itself
- The exact time in a note, and for screen readers and machines
- Moves on while people look at it, when you ask
- Any language and time zone

## When to use it

- **Use it when:** Something happened, and people want to know when.
- **Use something else when:** People choose a time. Use Timepicker or Calendar.

## Usage

```tsx
import { Timestamp } from "kazi-ui";

export function Example() {
  return (
    <p className="text-sm">
      Opens <Timestamp value="2027-05-04T09:40:00Z" format="relative" />
    </p>
  );
}
```

## Examples

### The date itself

In the time zone you name.

```tsx
<Timestamp
  value="2027-05-04T09:40:00Z"
  format="absolute"
  timeZone="Europe/Lisbon"
/>
```

### Only the day

In another language.

```tsx
<Timestamp
  value="2027-05-04T09:40:00Z"
  format="absolute"
  detail="date"
  locale="pt-PT"
  note={false}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `Date \| string \| number` |  | When: a date, a text such as `2027-05-04T09:40:00Z`, a day such as `2027-05-04`, or milliseconds. |
| `format` | `"relative" \| "absolute" \| "auto"` | `"auto"` | How long ago, the date itself, or the first for a week and then the second. |
| `live` | `boolean` | `false` | Moves on while people look at it. |
| `note` | `boolean` | `true` | Shows the exact time in a note. Without it, only screen readers and copies have it. |
| `locale` | `string` | `"en-US"` | How a date is written, by language. |
| `timeZone` | `string` |  | The time zone the date is in, such as `Africa/Nairobi`. Left out, it is the one of the reader. |
| `detail` | `"date" \| "time" \| "both"` | `"both"` | How much of the date is written. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<time>` does.

## Keyboard

- `Tab`: Show the exact time

[Back to the docs](README.md)
