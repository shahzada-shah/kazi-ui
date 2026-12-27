# Range Slider

A slider for one number or a range.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/range-slider-dark.png"><img src="../.github/media/range-slider-light.png" alt="Range Slider" width="560"></picture>

- The least, the most, and how far a step goes
- The value across from the label, in your own words
- Arrow keys, Page Up, Home and End
- Label, hint, error and a name in a form

## When to use it

- **Use it when:** About right is good enough: volume, opacity, how far away.
- **Use something else when:** People know the exact number. Use Input with type number.

## Usage

```tsx
"use client";

import { RangeSlider } from "kazi-ui";

export function Example() {
  return (
    <RangeSlider label="Volume" defaultValue={40} onValueChange={(volume) => console.log(volume)} />
  );
}
```

## Examples

### In your own words

A screen reader says it the same way.

```tsx
<RangeSlider
  label="How far"
  min={1}
  max={50}
  step={1}
  defaultValue={12}
  format={(value) => `${value} km`}
  hint="From where you are"
/>
```

### Sizes

The large one is easier on a phone.

```tsx
<RangeSlider size="small" aria-label="Small" hideValue defaultValue={30} />
<RangeSlider size="large" aria-label="Large" hideValue defaultValue={60} />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | What it sets. |
| `hint` | `ReactNode` |  | A line under it that helps. |
| `error` | `ReactNode` |  | What is wrong with it. It takes the place of the hint, and is read out. |
| `value` | `number` |  | Where it stands, when you keep it yourself. |
| `defaultValue` | `number` |  | Where it stands at the start. Left out, it is in the middle. |
| `onValueChange` | `(value: number) => void` |  | Runs while it moves. |
| `min` | `number` | `0` | The least it can be. |
| `max` | `number` | `100` | The most it can be. |
| `step` | `number` | `1` | How far one press of an arrow key goes. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `format` | `(value: number) => string` | `String` | Writes the value, such as `(value) => value + "%"`. A screen reader says it the same way. |
| `hideValue` | `boolean` | `false` | Leaves out the value across from the label. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<input>` does.

## Keyboard

- `← → ↑ ↓`: One step
- `Page Up, Page Down`: Several steps
- `Home, End`: To the least and to the most

[Back to the docs](README.md)
