# Duration Picker

A field for a length of time, such as 1 h 30 min.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/duration-picker-dark.png"><img src="../.github/media/duration-picker-light.png" alt="Duration Picker" width="560"></picture>

- Days, hours, minutes and seconds, as many as you need
- Every part can be typed, or stepped with the arrow keys
- What is too much for one part goes on to the next
- Lengths to pick with one press
- A shortest and a longest
- Your app gets seconds
- A label, a hint and an error, read out as they change

## When to use it

- **Use it when:** People set how long something runs, waits or lasts.
- **Use something else when:** It is a time of day. Use Timepicker.

## Usage

```tsx
"use client";

import { DurationPicker } from "kazi-ui";

export function Example() {
  return (
    <DurationPicker
      label="Crossing"
      defaultValue={5400}
      quick={[1800, 3600, 7200]}
      onValueChange={(seconds) => console.log(seconds)}
    />
  );
}
```

## Examples

### Other parts

From days to seconds.

```tsx
<DurationPicker
  label="Keep the logs for"
  units={["days", "hours"]}
  defaultValue={608400}
/>
<DurationPicker
  label="Wait between tries"
  units={["minutes", "seconds"]}
  step={5}
  defaultValue={90}
/>
```

### Shortest and longest

The buttons stop at both ends.

```tsx
<DurationPicker
  size="small"
  label="Break"
  hint="15 minutes to 2 hours."
  step={15}
  min={900}
  max={7200}
  defaultValue={2700}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | What goes in it. |
| `hint` | `ReactNode` |  | A line under it that helps. |
| `error` | `ReactNode` |  | What is wrong with it. It takes the place of the hint, and is read out. |
| `size` | `"small" \| "medium" \| "large"` |  | How large it is. |
| `disabled` | `boolean` |  | Dims it and takes no input. |
| `className` | `string` |  | Your own classes. They win over the built-in ones. |
| `style` | `CSSProperties` |  | Styles of your own, on the outer element. |
| `value` | `number` |  | How long, in seconds, when you keep it yourself. |
| `defaultValue` | `number` | `0` | How long at the start, in seconds. |
| `onValueChange` | `(seconds: number) => void` |  | Runs on every change, with all of it in seconds. |
| `units` | `readonly DurationUnit[]` | `["hours", "minutes"]` | The parts to fill in. |
| `min` | `number` | `0` | The shortest, in seconds. |
| `max` | `number` | `Infinity` | The longest, in seconds. |
| `step` | `number` | `1` | How much one step changes the smallest part. |
| `quick` | `readonly number[]` |  | Lengths to pick with one press, in seconds. |
| `name` | `string` |  | The name of the value in a form. It is sent in seconds. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

## Keyboard

- `↑  ↓`: One more or less of this part
- `Page Up, Page Down`: Ten
- `←  →`: To the part beside it

[Back to the docs](README.md)
