# Signal Recorder

What was on and off, moment by moment, on one time line.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/signal-recorder-dark.png"><img src="../.github/media/signal-recorder-light.png" alt="Signal Recorder" width="560"></picture>

- Lanes for what is on or off, and for numbers
- One line over all lanes reads every signal at that moment
- Works with the pointer, a finger and the arrow keys
- Milliseconds, seconds or your own way to write a moment

## When to use it

- **Use it when:** Someone has to find out what came first.
- **Use something else when:** It shows steps of a program with their children. Use a Trace Waterfall.

## Usage

```tsx
import { SignalRecorder, type Signal } from "kazi-ui";

export function Example() {
  const signals: Signal[] = [
    {
      id: "start",
      name: "Start button",
      changes: [
        [0, false],
        [120, true],
        [310, false],
      ],
    },
    {
      id: "motor",
      name: "Motor",
      changes: [
        [0, false],
        [180, true],
        [820, false],
      ],
    },
    {
      id: "speed",
      name: "Speed",
      unit: "rpm",
      changes: [
        [0, 0],
        [180, 0],
        [420, 1450],
        [820, 1450],
        [980, 200],
        [1000, 120],
      ],
    },
    {
      id: "fault",
      name: "Overload",
      changes: [
        [0, false],
        [805, true],
      ],
    },
  ];

  return (
    <SignalRecorder label="Before the stop" signals={signals} from={0} to={1000} />
  );
}
```

## Examples

### In your own words

Seconds in place of milliseconds, and open and closed in place of on and off.

```tsx
<SignalRecorder
  label="Gate"
  words={{ on: "open", off: "closed" }}
  formatTime={(at) => `${Math.round(at)} s`}
  from={0}
  to={60}
  signals={[
    {
      id: "gate",
      name: "Gate",
      changes: [
        [0, false],
        [12, true],
        [31, false],
      ],
    },
    {
      id: "car",
      name: "Car in the way",
      changes: [
        [0, false],
        [16, true],
        [24, false],
      ],
    },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `signals` | `readonly Signal[]` | `[]` | What was recorded, a lane for each. |
| `from` | `number` |  | The moment it starts. |
| `to` | `number` |  | The moment it ends. |
| `label` | `string` | `"Recording"` | What it is, for screen readers. |
| `formatTime` | `(at: number) => string` | `ms` | Writes a moment. |
| `format` | `(value: number) => string` | `plain` | Writes a number. |
| `laneHeight` | `number` | `36` | How high a lane is, in pixels. |
| `words` | `{ on?: string; off?: string }` |  | The words for on and off. |
| `empty` | `ReactNode` | `"Nothing recorded"` | What it says without signals. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `← →`: Move the line
- `Home End`: To the start or the end
- `Esc`: Take the line away

[Back to the docs](README.md)
