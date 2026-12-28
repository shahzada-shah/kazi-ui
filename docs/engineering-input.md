# Engineering Input

A field that takes 4.7k, 4k7 or 220n, and gives you the number.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/engineering-input-dark.png"><img src="../.github/media/engineering-input-light.png" alt="Engineering Input" width="560"></picture>

- Prefixes from pico to tera
- Writes it neatly when people leave the field
- Offers the nearest value that parts are sold in
- Says what is wrong when it cannot read it
- The least and the most it takes

## When to use it

- **Use it when:** People type parts and frequencies all day.
- **Use something else when:** The number has no unit, or only one size. Use a Number Input.

## Usage

```tsx
"use client";

import { EngineeringInput } from "kazi-ui";

export function Example() {
  return (
    <EngineeringInput
      label="Resistor"
      unit="Ω"
      series="E12"
      defaultValue={5000}
      onValueChange={(ohms) => console.log(ohms)}
    />
  );
}
```

## Examples

### With limits

From 1 Hz to 20 MHz, and nothing else.

```tsx
<EngineeringInput label="Clock" unit="Hz" min={1} max={20000000} defaultValue={16000000} />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `unit` | `string` | `""` | What it is counted in, such as `Ω`, `F` or `Hz`. |
| `value` | `number \| null` |  | The number, without a prefix, when you keep it yourself. |
| `defaultValue` | `number \| null` | `null` | The number at the start. |
| `onValueChange` | `(value: number \| null) => void` |  | Runs with the number, or `null` when it is empty or cannot be read. |
| `min` | `number` | `-Infinity` | The least it takes. |
| `max` | `number` | `Infinity` | The most it takes. |
| `series` | `"E6" \| "E12" \| "E24"` |  | Offers the nearest value that parts are sold in. |
| `wrong` | `ReactNode` |  | What it says when it cannot be read. |
| `label` | `string` | `"Value"` | What goes in it. |
| `labelAt` | `"above" \| "inside"` |  | Above the field, or inside it, from where it steps up once there is something to read. |
| `hint` | `ReactNode` |  | A line under it that helps. |
| `error` | `ReactNode` |  | What is wrong with it. It takes the place of the hint, and is read out. |
| `variant` | `"outline" \| "soft" \| "quiet"` |  | Outline and soft are for forms. Quiet has no box until someone points at it, for a title that can be edited in place. |
| `size` | `"small" \| "medium" \| "large"` |  | How large it is. Each is as tall as a button of that size. |
| `errorMotion` | `"nudge" \| "none"` |  | How it says no: a small nudge to the side when an error comes in, or nothing. |
| `icon` | `ReactNode` |  | Shown at the front, such as a magnifier. |
| `before` | `ReactNode` |  | Fixed words before what is typed, such as `https://`. |
| `after` | `ReactNode` |  | Fixed words after it, such as `kg`. |
| `end` | `ReactNode` |  | Anything at the end, such as a small button. |
| `clearable` | `boolean` |  | Adds a cross that empties it. |
| `labels` | `{ clear?: string; show?: string; less?: string; more?: string }` |  | What the small buttons are called, for screen readers. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<input>` does.

[Back to the docs](README.md)
