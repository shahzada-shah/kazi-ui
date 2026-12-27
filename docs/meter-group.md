# Meter Group

Several levels in one block, such as storage by type.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/meter-group-dark.png"><img src="../.github/media/meter-group-light.png" alt="Meter Group" width="560"></picture>

- Each with its name and its value in words
- Under each other, or side by side
- Each can have its own end

## When to use it

- **Use it when:** People compare how full a few things are.
- **Use something else when:** There is one. Use Gauge or Progress.

## Usage

```tsx
import { MeterGroup } from "kazi-ui";

export function Example() {
  return (
    <MeterGroup
      label="Boats"
      meters={[
        { label: "Seats", value: 184, max: 240, hint: "56 left on the 09:20" },
        { label: "Bikes", value: 11, max: 12 },
        { label: "Fuel", value: 62 },
      ]}
    />
  );
}
```

## Examples

### Side by side

Write the values the way people say them.

```tsx
<MeterGroup
  layout="row"
  size="small"
  format={(value, max) => `${value} of ${max} GB`}
  meters={[
    { label: "Photos", value: 38, max: 64 },
    { label: "Maps", value: 12, max: 64 },
    { label: "Music", value: 5, max: 64 },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `meters` | `readonly Meter[]` | `[]` | What is measured, and how full each one is. |
| `label` | `string` | `"Levels"` | What they have in common, for screen readers. |
| `layout` | `"stack" \| "row"` | `"stack"` | Under each other, or side by side where there is room. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `max` | `number` | `100` | What is full when a meter does not say so itself. |
| `format` | `(value: number, max: number) => string` | `share` | Writes the value of one. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<ul>` does.

[Back to the docs](README.md)
