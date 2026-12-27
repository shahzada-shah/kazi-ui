# Rotary Dial

A knob that turns to set a number.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/rotary-dial-dark.png"><img src="../.github/media/rotary-dial-light.png" alt="Rotary Dial" width="560"></picture>

- Drag it around, use the wheel, or the arrow keys
- It turns in clicks, and each one can be seen
- The number stands in the middle, written your way
- It stops at both ends, and never jumps over the gap
- A real slider for screen readers
- A label, a hint and an error, read out as they change

## When to use it

- **Use it when:** People set a level by feel, such as sound, light or heat.
- **Use something else when:** An exact number matters most. Use Scrub Input or Input.

## Usage

```tsx
"use client";

import { RotaryDial } from "kazi-ui";

export function Example() {
  return (
    <RotaryDial
      label="Horn"
      defaultValue={40}
      step={5}
      format={(value) => `${value}%`}
      onValueChange={(horn) => console.log(horn)}
    />
  );
}
```

## Examples

### Three sizes

With a few clicks, or with many.

```tsx
<RotaryDial size="small" label="Fan" min={0} max={5} defaultValue={2} />
<RotaryDial
  label="Heat"
  min={16}
  max={26}
  step={0.5}
  defaultValue={21}
  format={(value) => `${value}°`}
/>
<RotaryDial
  size="large"
  label="Bass"
  min={-12}
  max={12}
  defaultValue={3}
  format={(value) => (value > 0 ? `+${value}` : String(value))}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` | `"Level"` | What goes in it. |
| `hint` | `ReactNode` |  | A line under it that helps. |
| `error` | `ReactNode` |  | What is wrong with it. It takes the place of the hint, and is read out. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `disabled` | `boolean` |  | Dims it and takes no input. |
| `className` | `string` |  | Your own classes. They win over the built-in ones. |
| `style` | `CSSProperties` |  | Styles of your own, on the outer element. |
| `value` | `number` |  | The number, when you keep it yourself. |
| `defaultValue` | `number` |  | The number at the start. |
| `onValueChange` | `(value: number) => void` |  | Runs with every new number. |
| `min` | `number` | `0` | The number at the start of the turn. |
| `max` | `number` | `100` | The number at its end. |
| `step` | `number` | `1` | How far one click of the dial goes. |
| `format` | `(value: number) => string` | `String` | How the number is written, such as `(value) => `${value} dB``. |
| `name` | `string` |  | The name of the value in a form. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

## Keyboard

- `↑  ↓`: One click
- `Page Up, Page Down`: Ten clicks
- `Home, End`: The least, the most

[Back to the docs](README.md)
