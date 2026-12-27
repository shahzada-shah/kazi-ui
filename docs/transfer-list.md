# Transfer List

Two lists with buttons to move items between them.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/transfer-list-dark.png"><img src="../.github/media/transfer-list-light.png" alt="Transfer List" width="560"></picture>

- Mark several, and move them with a button
- All of it with the keyboard
- Says how many moved, and where to
- Stands on top of each other on a phone
- Goes along in a form, once for each

## When to use it

- **Use it when:** People choose many from a long list, and want to see both sides.
- **Use something else when:** They choose a few. Use Dropdown, which picks several.

## Usage

```tsx
import { TransferList } from "kazi-ui";

export function Example() {
  return (
    <TransferList
      label="Stops on this line"
      items={[
        "North pier",
        "Old town",
        "Market quay",
        "Island",
        "Lighthouse",
        "Gardens",
      ]}
      defaultValue={["North pier", "Island"]}
    />
  );
}
```

## Examples

### Your own words

With a hint beside a row.

```tsx
<TransferList
  names={["Crew", "On the 09:20"]}
  items={[
    { label: "Noor", hint: "Captain" },
    { label: "Ilan", hint: "Deck" },
    { label: "Mara", hint: "Off today", disabled: true },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | What goes in it. |
| `hint` | `ReactNode` |  | A line under it that helps. |
| `error` | `ReactNode` |  | What is wrong with it. It takes the place of the hint, and is read out. |
| `size` | `"small" \| "medium" \| "large"` |  | How large it is. |
| `disabled` | `boolean` |  | Dims it and takes no input. |
| `className` | `string` |  | Your own classes. They win over the built-in ones. |
| `style` | `CSSProperties` |  | Styles of your own, on the outer element. |
| `items` | `readonly (string \| TransferItem)[]` | `[]` | Everything there is, on either side. |
| `value` | `string[]` |  | What is on the second side, in order. |
| `defaultValue` | `string[]` | `[]` | What is on the second side at the start. |
| `onValueChange` | `(value: string[]) => void` |  | Runs when something moves. |
| `names` | `readonly [string, string]` | `["Available", "Chosen"]` | What the two sides are called. |
| `labels` | `{ add?: string; remove?: string }` |  | What the buttons do, for screen readers. |
| `name` | `string` |  | The name of the value in a form. It is sent once for each. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

## Keyboard

- `Space`: Marks a row
- `Enter`: Moves it to the other side
- `Command + A`: Marks all of them

[Back to the docs](README.md)
