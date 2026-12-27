# Size Picker

A grid of sizes. The ones that are sold out are crossed out.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/size-picker-dark.png"><img src="../.github/media/size-picker-light.png" alt="Size Picker" width="560"></picture>

- As many beside each other as fit, all as wide
- Sold out ones have a line through them, and say so
- Room for a link to a size guide
- The whole word for screen readers, such as Medium for M
- Real radio buttons, so forms and screen readers know them
- A label, a hint and an error, read out as they change

## When to use it

- **Use it when:** Something comes in sizes people know.
- **Use something else when:** Each choice needs a line to explain it. Use Choice Tiles.

## Usage

```tsx
import { SizePicker, TextLink } from "kazi-ui";

export function Example() {
  return (
    <SizePicker
      label="Size"
      guide={<TextLink href="#guide">Size guide</TextLink>}
      items={["XS", "S", "M", { label: "L", soldOut: true }, "XL"]}
      defaultValue="M"
    />
  );
}
```

## Examples

### Numbers

They stand in line.

```tsx
<SizePicker
  size="small"
  label="Boots"
  items={[
    "38",
    "39",
    "40",
    "41",
    "42",
    { label: "43", soldOut: true },
    "44",
    "45",
  ]}
  defaultValue="41"
/>
```

### An error

It is read out as it comes.

```tsx
<SizePicker
  label="Life vest"
  error="Pick a size first."
  items={[
    { label: "S", name: "Small" },
    { label: "M", name: "Medium" },
    { label: "L", name: "Large" },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `items` | `readonly (string \| SizeItem)[]` | `[]` | The sizes, as words or with more to say. |
| `guide` | `ReactNode` |  | Stands across from the label, such as a link to a size guide. |
| `soldOutLabel` | `string` | `"sold out"` | What is said of one that is sold out. |
| `label` | `string` | `"Size"` | What goes in it. |
| `hint` | `ReactNode` |  | A line under it that helps. |
| `error` | `ReactNode` |  | What is wrong with it. It takes the place of the hint, and is read out. |
| `size` | `"small" \| "medium" \| "large"` |  | How large it is. |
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
