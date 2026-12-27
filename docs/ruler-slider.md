# Ruler Slider

A ruler to drag under a fixed mark, for an exact value.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/ruler-slider-dark.png"><img src="../.github/media/ruler-slider-light.png" alt="Ruler Slider" width="560"></picture>

- Room for exact values on a small screen
- Steps as small as a tenth or less
- Drag it, or use the keyboard
- The value in words of your own

## When to use it

- **Use it when:** The scale is long and the exact value matters, such as a weight or a frequency.
- **Use something else when:** The whole scale should be seen at once. Use Range Slider.

## Usage

```tsx
import { RulerSlider } from "kazi-ui";

export function Example() {
  return (
    <RulerSlider
      label="Weight"
      min={30}
      max={150}
      step={0.5}
      defaultValue={68.5}
      format={(kg) => `${kg} kg`}
    />
  );
}
```

## Examples

### Tenths

From 88 to 108.

```tsx
<RulerSlider
  label="Station"
  min={88}
  max={108}
  step={0.1}
  spacing={12}
  defaultValue={98.6}
  format={(mhz) => mhz.toFixed(1)}
  className="max-w-sm"
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `number` |  | The value, when you keep it yourself. |
| `defaultValue` | `number` |  | The value at the start. Left out, it is in the middle. |
| `onValueChange` | `(value: number) => void` |  | Called with every new value. |
| `label` | `string` | `"Value"` | What it sets. |
| `min` | `number` | `0` | The least it can be. |
| `max` | `number` | `100` | The most it can be. |
| `step` | `number` | `1` | From one line to the next. |
| `format` | `(value: number) => string` | `String` | Writes a value, such as `(kg) => kg + " kg"`. |
| `spacing` | `number` | `10` | The room between two lines, in pixels. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `disabled` | `boolean` | `false` | Dims it and takes no input. |
| `name` | `string` |  | The name of the value in a form. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `←  →`: One step
- `Page Up, Page Down`: Ten steps
- `Home, End`: The least and the most

[Back to the docs](README.md)
