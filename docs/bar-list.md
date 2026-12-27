# Bar List

A ranked list with a bar behind each row.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/bar-list-dark.png"><img src="../.github/media/bar-list-light.png" alt="Bar List" width="560"></picture>

- Sorts itself, or keeps your order
- Rows can be links
- Only the first few, when there are many
- Numbers written your way

## When to use it

- **Use it when:** People compare one number across names, such as visits by page.
- **Use something else when:** The number changes over time. Use a Chart.

## Usage

```tsx
import { BarList } from "kazi-ui";

export function Example() {
  return (
    <BarList
      title="Pier"
      unit="Trips"
      items={[
        { label: "North pier", value: 1240 },
        { label: "West pier", value: 860 },
        { label: "Lighthouse", value: 412 },
        { label: "Old harbor", value: 96 },
      ]}
    />
  );
}
```

## Examples

### Links and money

The three largest.

```tsx
<BarList
  title="Route"
  unit="Sales"
  limit={3}
  format={(value) => "$" + value.toLocaleString("en-US")}
  items={[
    { label: "Harbor to lighthouse", value: 5200, href: "#lighthouse" },
    { label: "Harbor to old town", value: 3900, href: "#town" },
    { label: "Round trip", value: 7100, href: "#round" },
    { label: "Night boat", value: 800, href: "#night" },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `items` | `readonly Item[]` | `[]` | What is compared. The largest comes first. |
| `title` | `ReactNode` |  | What it shows, over the names. |
| `unit` | `ReactNode` |  | What the numbers are, over them. |
| `ordered` | `boolean` | `false` | Keeps the order you give. |
| `limit` | `number` |  | Only this many. |
| `max` | `number` |  | What a full bar stands for. Left out, it is the largest one. |
| `format` | `(value: number) => string` | `plain` | Writes a number. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `empty` | `ReactNode` | `"Nothing to compare yet"` | What it says while there is nothing. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
