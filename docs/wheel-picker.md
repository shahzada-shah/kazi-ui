# Wheel Picker

A scrolling wheel of options, as on a phone.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/wheel-picker-dark.png"><img src="../.github/media/wheel-picker-light.png" alt="Wheel Picker" width="560"></picture>

- Scrolls the way the device does, and stops on a row
- Arrow keys, Home, End and letters
- 3, 5 or 7 rows
- Rows that cannot be picked are passed

## When to use it

- **Use it when:** People pick from a list they know, mostly on a phone: a month, a size.
- **Use something else when:** There are more than thirty. Use Dropdown, which can be searched.

## Usage

```tsx
import { WheelPicker } from "kazi-ui";

export function Example() {
  return (
    <WheelPicker
      label="Month"
      defaultValue="June"
      items={[
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December",
      ]}
    />
  );
}
```

## Examples

### Three rows

For a small space, with one that cannot be picked.

```tsx
<WheelPicker
  rows={3}
  label="Class"
  defaultValue="Deck"
  items={["Deck", { label: "Cabin", disabled: true }, "Lounge", "Bike"]}
  className="max-w-60"
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `items` | `readonly (string \| WheelItem)[]` | `[]` | The rows: plain words, or items with a value. |
| `value` | `string \| null` |  | The picked one, when you keep it yourself. |
| `defaultValue` | `string \| null` | `null` | The picked one at the start. |
| `onValueChange` | `(value: string) => void` |  | Runs when another row comes to the middle. |
| `rows` | `3 \| 5 \| 7` | `5` | How many rows show. |
| `name` | `string` |  | The name of the value in a form. |
| `label` | `string` | `"Pick one"` | What goes in it. |
| `hint` | `ReactNode` |  | A line under it that helps. |
| `error` | `ReactNode` |  | What is wrong with it. It takes the place of the hint, and is read out. |
| `size` | `"small" \| "medium" \| "large"` |  | How large it is. |
| `disabled` | `boolean` |  | Dims it and takes no input. |
| `className` | `string` |  | Your own classes. They win over the built-in ones. |
| `style` | `CSSProperties` |  | Styles of your own, on the outer element. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

## Keyboard

- `Up, Down`: Goes to the next row
- `Home, End`: Goes to the first or the last
- `Letters`: Goes to the row that starts with them

[Back to the docs](README.md)
