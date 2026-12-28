# Inventory Grid

Items of different sizes that people arrange in cells.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/inventory-grid-dark.png"><img src="../.github/media/inventory-grid-light.png" alt="Inventory Grid" width="560"></picture>

- Items as wide and high as you like
- Shows where it would land, and whether it fits, by the line as well as the color
- What does not fit goes back to its place
- Everything works with the arrow keys
- Screen readers hear the place, and whether it fits

## When to use it

- **Use it when:** The room is limited, and how things are arranged matters.
- **Use something else when:** Everything has the same size and only the order counts. Use a Sortable List or a Bento Grid.

## Usage

```tsx
import { InventoryGrid } from "kazi-ui";
import {
  CameraIcon,
  FlagIcon,
  KeyIcon,
  MapIcon,
  PackageIcon,
} from "kazi-ui/icons";

export function Example() {
  return (
    <InventoryGrid
      label="Backpack"
      columns={7}
      rows={5}
      defaultItems={[
        {
          id: "tent",
          name: "Tent",
          at: [0, 0],
          size: [3, 2],
          icon: <PackageIcon />,
        },
        {
          id: "camera",
          name: "Camera",
          at: [3, 0],
          size: [2, 1],
          icon: <CameraIcon />,
        },
        { id: "map", name: "Map", at: [5, 0], size: [1, 2], icon: <MapIcon /> },
        { id: "flares", name: "Flares", at: [0, 3], icon: <FlagIcon />, count: 4 },
        { id: "key", name: "Key", at: [2, 3], icon: <KeyIcon /> },
      ]}
    />
  );
}
```

## Examples

### Only to look at

For someone else's bag, or a summary.

```tsx
<InventoryGrid
  readOnly
  label="Locker"
  columns={5}
  rows={2}
  defaultItems={[
    { id: "coat", name: "Coat", at: [0, 0], size: [2, 2] },
    { id: "boots", name: "Boots", at: [2, 0], size: [2, 1] },
    { id: "torch", name: "Torch", at: [2, 1] },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `items` | `readonly InventoryItem[]` |  | What is in it, when you keep it yourself. |
| `defaultItems` | `readonly InventoryItem[]` | `[]` | What is in it at the start. |
| `onItemsChange` | `(items: InventoryItem[]) => void` |  | Runs with all of them once one was moved. |
| `columns` | `number` | `8` | How many cells it is wide. |
| `rows` | `number` | `5` | How many cells it is high. |
| `cell` | `number` | `52` | The most a cell is wide, in pixels. |
| `label` | `string` | `"Items"` | What it holds. |
| `readOnly` | `boolean` | `false` | They can be seen, and not moved. |
| `onItemPress` | `(id: string) => void` |  | Runs with the id of the one someone pressed. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `← → ↑ ↓`: To another item, or move the one that is lifted
- `Enter`: Lift it, and put it down
- `Esc`: Put it back in its place

[Back to the docs](README.md)
