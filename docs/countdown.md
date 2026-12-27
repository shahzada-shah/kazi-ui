# Countdown

Counts down to a date and time.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/countdown-dark.png"><img src="../.github/media/countdown-light.png" alt="Countdown" width="560"></picture>

- Counts to a time, or for a number of seconds
- Digits that keep their width
- Read out once at the end, and not every second
- Leaves out days and hours once there are none
- No movement for people who asked for less

## When to use it

- **Use it when:** Something starts or ends soon, and people wait for it.
- **Use something else when:** It is days away and nobody waits. Write the date.

## Usage

```tsx
import { Countdown } from "kazi-ui";

export function Example() {
  return (
    <Countdown
      label="The gate closes in"
      seconds={5400}
      doneLabel="The gate is closed"
    />
  );
}
```

## Examples

### One line

For a small place.

```tsx
<Countdown
  variant="line"
  size="small"
  label="Your seats are held for"
  seconds={600}
  doneLabel="The seats are free again"
/>
```

### It ends

Wait ten seconds to see it.

```tsx
<Countdown size="small" seconds={10} doneLabel="All aboard" />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `to` | `string \| number \| Date` |  | When it ends: a time with its zone, such as `2026-06-24T09:20:00Z`. |
| `seconds` | `number` |  | How long it runs from now, in seconds, in place of an end. |
| `label` | `ReactNode` |  | What it counts to. |
| `doneLabel` | `string` | `"It is time"` | What it says at the end, and has read out. |
| `onEnd` | `() => void` |  | Runs once at the end. |
| `variant` | `"parts" \| "line"` | `"parts"` | The parts beside each other with their names, or one short line. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `units` | `{ days?: string; hours?: string; minutes?: string; seconds?: string }` |  | The names of the parts. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
