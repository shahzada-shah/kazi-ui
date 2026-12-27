# List Input

A field for several values, one per row.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/list-input-dark.png"><img src="../.github/media/list-input-light.png" alt="List Input" width="560"></picture>

- Enter makes a new line, and Backspace takes an empty one
- Drag a line, or move it with the arrow keys
- Checks each line once someone leaves it
- A most, that is counted
- A label, a hint and an error, read out as they change

## When to use it

- **Use it when:** People fill in a short list in an order that matters.
- **Use something else when:** The words are short and have no order. Use Tag Input.

## Usage

```tsx
import { ListInput } from "kazi-ui";

export function Example() {
  return (
    <ListInput
      label="Stops"
      defaultValue={["North pier", "Market", "Lighthouse"]}
      addLabel="Add a stop"
    />
  );
}
```

## Examples

### Checked

Leave the second one to see it.

```tsx
<ListInput
  label="Guests"
  defaultValue={["noor@harbor.app", "sam"]}
  max={4}
  placeholder="name@example.com"
  check={(line) =>
    line && !line.includes("@") ? "This needs an @." : undefined
  }
  className="max-w-sm"
/>
```

### In one order

Nothing to drag.

```tsx
<ListInput
  label="Notes"
  fixed
  defaultValue={["Bring a coat"]}
  className="max-w-sm"
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `readonly string[]` |  | The lines, when you keep them yourself. |
| `defaultValue` | `readonly string[]` | `[""]` | The lines at the start. |
| `onValueChange` | `(value: string[]) => void` |  | Called on every change. |
| `check` | `(value: string, index: number) => ReactNode` |  | Says what is wrong with a line, once someone has left it, or nothing when it is fine. |
| `label` | `string` | `"List"` | What goes in it. |
| `hint` | `ReactNode` |  | A line under it that helps. |
| `error` | `ReactNode` |  | What is wrong with it. It takes the place of the hint, and is read out. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `disabled` | `boolean` |  | Dims it and takes no input. |
| `className` | `string` |  | Your own classes. They win over the built-in ones. |
| `style` | `CSSProperties` |  | Styles of your own, on the outer element. |
| `max` | `number` | `Infinity` | The most rows there can be. |
| `placeholder` | `string` |  | The words an empty row shows. |
| `addLabel` | `string` | `"Add another"` | What the button for one more says. |
| `fixed` | `boolean` | `false` | Keeps the rows where they are. |
| `name` | `string` |  | The name of the values in a form. It is sent once for each row. |
| `labels` | `{ row?: string; remove?: string; move?: string }` |  | The words screen readers hear. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Enter`: A new line under this one
- `Backspace`: Take an empty line away
- `↑  ↓`: On the handle, move the line

[Back to the docs](README.md)
