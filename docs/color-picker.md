# Color Picker

Named swatches, plus a field for any hex color.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/color-picker-dark.png"><img src="../.github/media/color-picker-light.png" alt="Color Picker" width="560"></picture>

- Colors with names, one press each
- Reads short and long codes, and says when one is not a color
- Says the picked one in words
- Goes along in a form

## When to use it

- **Use it when:** People give something a color of their own: a label, a calendar.
- **Use something else when:** Only a few are right. Use Radio Group, with their names.

## Usage

```tsx
import { ColorPicker } from "kazi-ui";

export function Example() {
  return (
    <ColorPicker
      label="Color of the line"
      defaultValue="#1f6f5c"
      swatches={[
        { name: "Harbor", value: "#1f6f5c" },
        { name: "Slate", value: "#51606e" },
        { name: "Sand", value: "#c9b48a" },
        { name: "Brick", value: "#a1523f" },
        { name: "Night", value: "#23262b" },
      ]}
    />
  );
}
```

## Examples

### Only these

Without the field, nothing else can be picked.

```tsx
<ColorPicker
  fixed
  label="Flag"
  swatches={[
    { name: "White", value: "#f7f7f5" },
    { name: "Red", value: "#b3392f" },
    { name: "Navy", value: "#25364f" },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` | `"Color"` | What goes in it. |
| `hint` | `ReactNode` |  | A line under it that helps. |
| `error` | `ReactNode` |  | What is wrong with it. It takes the place of the hint, and is read out. |
| `size` | `"small" \| "medium" \| "large"` |  | How large it is. |
| `disabled` | `boolean` |  | Dims it and takes no input. |
| `className` | `string` |  | Your own classes. They win over the built-in ones. |
| `style` | `CSSProperties` |  | Styles of your own, on the outer element. |
| `value` | `string` |  | The color as `#rrggbb`, when you keep it yourself. |
| `defaultValue` | `string` | `""` | The color at the start. |
| `onValueChange` | `(value: string) => void` |  | Runs on every change, with a full color. |
| `swatches` | `readonly ColorSwatch[]` | `[]` | Colors to pick with one press. Give each a name. |
| `fixed` | `boolean` | `false` | Leaves out the field for a color of their own. |
| `fieldLabel` | `string` | `"Color code"` | What the field is called. |
| `name` | `string` |  | The name of the value in a form. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

[Back to the docs](README.md)
