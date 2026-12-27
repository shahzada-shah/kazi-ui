# Swatch Picker

A row of colors or materials to pick from.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/swatch-picker-dark.png"><img src="../.github/media/swatch-picker-light.png" alt="Swatch Picker" width="560"></picture>

- Says the name of the picked one beside the label
- One color, two halves, or a picture of a finish
- A line and a check mark the picked one, never only the color
- Sold out ones have a line through them, and say so
- Real radio buttons, so forms and screen readers know them
- A label, a hint and an error, read out as they change

## When to use it

- **Use it when:** Something comes in a few colors or materials.
- **Use something else when:** Any color is possible. Use Color Picker.

## Usage

```tsx
import { SwatchPicker } from "kazi-ui";

export function Example() {
  return (
    <SwatchPicker
      label="Hull"
      items={[
        { name: "Chalk", color: "#e9e6df" },
        { name: "Slate", color: "#5b6470" },
        { name: "Ink", color: "#1b1d22" },
        { name: "Chalk and ink", color: ["#e9e6df", "#1b1d22"] },
        { name: "Moss", color: "#6c7a5a", soldOut: true },
      ]}
      defaultValue="Slate"
    />
  );
}
```

## Examples

### A finish

Square, larger, and with pictures.

```tsx
<SwatchPicker
  size="large"
  shape="square"
  label="Deck"
  items={[
    { name: "Fog", image: "/photos/fog.jpg" },
    { name: "Dusk", image: "/photos/dusk.jpg" },
  ]}
  defaultValue="Fog"
/>
```

### Small

For a card in a shop.

```tsx
<SwatchPicker
  size="small"
  showName={false}
  label="Sail"
  items={[
    { name: "White", color: "#f7f7f5" },
    { name: "Gray", color: "#9a9a98" },
    { name: "Black", color: "#151515" },
  ]}
  defaultValue="White"
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `items` | `readonly Swatch[]` | `[]` | The colors or finishes to pick from. |
| `shape` | `"round" \| "square"` | `"round"` | Round, or square with round corners for a finish. |
| `showName` | `boolean` | `true` | Writes the name of the picked one beside the label. |
| `soldOutLabel` | `string` | `"sold out"` | What is said of one that is sold out. |
| `label` | `string` | `"Color"` | What goes in it. |
| `hint` | `ReactNode` |  | A line under it that helps. |
| `error` | `ReactNode` |  | What is wrong with it. It takes the place of the hint, and is read out. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `disabled` | `boolean` |  | Dims it and takes no input. |
| `className` | `string` |  | Your own classes. They win over the built-in ones. |
| `style` | `CSSProperties` |  | Styles of your own, on the outer element. |
| `value` | `string \| null` |  | What is picked, when you keep it yourself. |
| `defaultValue` | `string \| null` | `null` | What is picked at the start. |
| `onValueChange` | `(value: string) => void` |  | Runs on every change. |
| `name` | `string` |  | The name of the value in a form. |
| `required` | `boolean` |  | It has to be filled in. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

## Keyboard

- `←  →`: The one beside it
- `Tab`: In, and out

[Back to the docs](README.md)
