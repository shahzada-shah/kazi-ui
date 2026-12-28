# Effort Slider

A few named stops, with a line that says what each one means.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/effort-slider-dark.png"><img src="../.github/media/effort-slider-light.png" alt="Effort Slider" width="560"></picture>

- Drag it, press a stop or use the arrow keys
- A note under it for the stop that is chosen
- The notes hold their room, so nothing moves
- Sends its value with a form

## When to use it

- **Use it when:** The choices go from less to more, and have names and not numbers.
- **Use something else when:** It is a number. Use a Ruler Slider or a Range Slider. Without an order, use a Toggle Button Group.

## Usage

```tsx
import { EffortSlider } from "kazi-ui";

export function Example() {
  return (
    <EffortSlider
      label="Review"
      ends={["Faster", "More thorough"]}
      defaultValue="normal"
      levels={[
        { value: "quick", label: "Quick", note: "Reads only what changed." },
        {
          value: "normal",
          label: "Normal",
          note: "Reads the change and the files around it.",
        },
        {
          value: "deep",
          label: "Deep",
          note: "Reads the whole project first. This takes a few minutes.",
        },
        {
          value: "full",
          label: "Everything",
          note: "Also runs all tests before and after.",
        },
      ]}
    />
  );
}
```

## Examples

### Without notes

Low, medium and high are there from the start.

```tsx
<EffortSlider size="small" label="Compression" />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` | `"Effort"` | What it sets. |
| `levels` | `readonly EffortLevel[]` | `LEVELS` | The stops, from the least to the most. |
| `value` | `string` |  | The one that is chosen, when you keep it yourself. |
| `defaultValue` | `string` |  | The one that is chosen at the start. |
| `onValueChange` | `(value: string) => void` |  | Runs with the one someone chose. |
| `ends` | `readonly [string, string]` |  | What the two ends mean, such as `["Faster", "Smarter"]`. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `name` | `string` |  | The name of the value in a form. |
| `disabled` | `boolean` | `false` | Dims it and takes no input. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `← →`: One stop less or more
- `Home End`: The least or the most

[Back to the docs](README.md)
