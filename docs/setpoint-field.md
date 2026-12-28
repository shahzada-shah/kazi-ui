# Setpoint Field

A number that is read over before it is sent.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/setpoint-field-dark.png"><img src="../.github/media/setpoint-field-light.png" alt="Setpoint Field" width="560"></picture>

- The range is checked before anything is sent
- Shows the old value, the new one and the difference first
- Waits for an answer, and says so when it was not sent
- Goes back with Esc, with the number still there

## When to use it

- **Use it when:** A wrong number would move something real.
- **Use something else when:** It can be put back with no harm done. Use a Scrub Input or a Currency Input.

## Usage

```tsx
"use client";

import { useState } from "react";
import { SetpointField } from "kazi-ui";

export function Example() {
  const [speed, setSpeed] = useState(1450);

  return (
    <SetpointField
      label="Fan speed"
      unit="rpm"
      value={speed}
      min={600}
      max={1800}
      step={10}
      onSend={setSpeed}
    />
  );
}
```

## Examples

### When it is not sent

The number stays, so it can be sent again.

```tsx
<SetpointField
  label="Oven"
  unit="°C"
  value={180}
  min={60}
  max={260}
  onSend={() => Promise.reject(new Error("offline"))}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `number` | `0` | What is set now. |
| `onSend` | `(value: number) => unknown` |  | Runs with the new one, once someone has read it over and sent it. With a promise it waits, and says so when that fails. |
| `label` | `string` | `"Setpoint"` | What it sets. |
| `unit` | `string` | `""` | What it is counted in, such as `°C`. |
| `min` | `number` | `0` | The least it can be. |
| `max` | `number` | `100` | The most it can be. |
| `step` | `number` | `1` | From one value to the next with the arrow keys. |
| `format` | `(value: number) => string` | `plain` | Writes a value. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `disabled` | `boolean` | `false` | It can be seen, and not changed. |
| `labels` | `Partial<typeof words>` |  | The words on the small parts. |
| `className` | `string` |  | Your own classes for the outer element. |
| `style` | `React.CSSProperties` |  | Styles of your own, on the outer element. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

## Keyboard

- `↑ ↓`: One step more or less
- `Enter`: Read it over, then send it
- `Esc`: Back to the field

[Back to the docs](README.md)
