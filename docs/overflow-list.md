# Overflow List

A row that moves what does not fit into a menu.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/overflow-list-dark.png"><img src="../.github/media/overflow-list-light.png" alt="Overflow List" width="560"></picture>

- Measures itself, and changes with its place
- What has no room can still be used, from a menu
- Buttons, links, badges or anything of yours in the row
- Keeps as many as you say

## When to use it

- **Use it when:** A row of actions or tags stands in a place that gets narrow.
- **Use something else when:** People should see all of it. Let the row wrap.

## Usage

```tsx
"use client";

import { Button, OverflowList } from "kazi-ui";

export function Example() {
  return (
    <OverflowList
      label="Trip"
      items={["Book", "Share", "Move", "Copy", "Print", "Remove"].map((name) => ({
        label: name,
        onSelect: () => console.log(name),
        content: (
          <Button size="small" variant="soft" onClick={() => console.log(name)}>
            {name}
          </Button>
        ),
      }))}
    />
  );
}
```

## Examples

### Tags

In a cell of a table.

```tsx
<OverflowList
  className="max-w-52"
  gap={4}
  items={["Island", "Night", "Food", "Dogs welcome", "Quiet"].map((tag) => ({
    label: tag,
    content: <Badge>{tag}</Badge>,
  }))}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `items` | `readonly Item[]` | `[]` | The things in the row, the first one first. |
| `gap` | `4 \| 6 \| 8 \| 12 \| 16` | `8` | The room between them, in pixels. |
| `min` | `number` | `0` | How many stay in the row, however little room there is. |
| `label` | `string` |  | What the row holds, for screen readers. |
| `moreLabel` | `(count: number) => string` | `(count) => `${count} more`` | What the button for the rest is called, with how many there are. |
| `onOverflowChange` | `(hidden: readonly Item[]) => void` |  | Runs when more or fewer fit. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Tab`: Through the row, and then to the rest
- `↓`: Open the menu

[Back to the docs](README.md)
