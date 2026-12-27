# Timer

A stopwatch with start, pause and reset.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/timer-dark.png"><img src="../.github/media/timer-light.png" alt="Timer" width="560"></picture>

- Start, pause, go on and start over
- Keeps the right time, even on a slow page
- Screen readers hear it when it stops, not every second
- Hundredths of a second, when you need them

## When to use it

- **Use it when:** People measure how long something takes.
- **Use something else when:** Something ends at a set time. Use Countdown.

## Usage

```tsx
"use client";

import { Timer } from "kazi-ui";

export function Example() {
  return (
    <Timer
      label="Crossing"
      onPause={(milliseconds) => console.log(milliseconds)}
    />
  );
}
```

## Examples

### Small and exact

With the hundredths.

```tsx
<Timer size="small" precise label="Boarding" />
```

### Goes on from before

It starts at what you give it.

```tsx
<Timer defaultValue={3849000} label="Shift" />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `defaultValue` | `number` | `0` | Milliseconds it starts with. |
| `autoStart` | `boolean` | `false` | Runs from the start. |
| `label` | `string` | `"Timer"` | What is timed, for screen readers. |
| `precise` | `boolean` | `false` | Adds the hundredths of a second. |
| `hideControls` | `boolean` | `false` | Leaves out the buttons. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `onStart` | `(value: number) => void` |  | Runs when it starts, and again after a pause. |
| `onPause` | `(value: number) => void` |  | Runs when it stops, with the milliseconds so far. |
| `onReset` | `() => void` |  | Runs when it goes back to zero. |
| `labels` | `Partial<typeof words>` |  | Your own words for the buttons and messages. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
