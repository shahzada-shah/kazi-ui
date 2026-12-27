# Sortable List

A list whose rows people can put in their own order.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/sortable-list-dark.png"><img src="../.github/media/sortable-list-light.png" alt="Sortable List" width="560"></picture>

- Press the handle, move the row, press again
- All of it with the keyboard, and a way back
- Says where the row is
- Icons, a second line, numbers

## When to use it

- **Use it when:** The order is for people to decide.
- **Use something else when:** It follows from the data. Use Table.

## Usage

```tsx
import { SortableList } from "kazi-ui";

export function Example() {
  return (
    <SortableList
      label="Stops"
      numbered
      defaultValue={[
        { id: "north", label: "North pier", hint: "09:20" },
        { id: "market", label: "Market square", hint: "09:32" },
        { id: "light", label: "Lighthouse", hint: "09:48" },
        { id: "beach", label: "Long beach", hint: "10:05" },
      ]}
    />
  );
}
```

## Examples

### Small, with icons

Something of your own can stand at the end of a row.

```tsx
<SortableList
  size="small"
  label="On the start page"
  className="max-w-xs"
  defaultValue={[
    { id: "map", label: "Map", icon: <MapPinIcon /> },
    {
      id: "tickets",
      label: "Tickets",
      icon: <ReceiptIcon />,
      end: <Badge size="small">2</Badge>,
    },
    { id: "news", label: "News", icon: <BellIcon /> },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `readonly SortableItem[]` |  | The rows in their order, when you keep it yourself. |
| `defaultValue` | `readonly SortableItem[]` | `[]` | The rows at the start. |
| `onValueChange` | `(items: readonly SortableItem[]) => void` |  | Runs with every row in its new order, once a row is put down. |
| `label` | `string` | `"List"` | What the rows have in common, for screen readers. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `numbered` | `boolean` | `false` | Shows the number of each row. |
| `disabled` | `boolean` | `false` | Off: it can be seen, and not used. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<ol>` does.

## Keyboard

- `Enter, Space`: Picks the row up, and puts it down
- `Up, Down`: Moves it by one
- `Home, End`: Moves it to the first or the last place
- `Escape`: Puts it back where it was

[Back to the docs](README.md)
