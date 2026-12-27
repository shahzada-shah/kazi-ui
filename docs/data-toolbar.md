# Data Toolbar

Search, filters, sorting and layout for a table or list.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/data-toolbar-dark.png"><img src="../.github/media/data-toolbar-light.png" alt="Data Toolbar" width="560"></picture>

- One value holds all of it: the words, the filters, the order and the layout
- Every filter that is set stands under the bar as a chip that can be taken off
- The button for filters says how many are set
- Screen readers hear how many rows are left
- The parts wrap to a second row on a phone

## When to use it

- **Use it when:** A table or a list has more rows than people can look through.
- **Use something else when:** There are only a few filters and nothing else. Use Filter Chips.

## Usage

```tsx
"use client";

import { DataToolbar } from "kazi-ui";
import { GridIcon, ListIcon } from "kazi-ui/icons";

export function Example() {
  return (
    <DataToolbar
      facets={[
        {
          id: "state",
          label: "State",
          options: ["On time", "Late", "In repair"],
        },
        {
          id: "pier",
          label: "Pier",
          options: ["West Bay", "North Pier", "Old Harbor"],
        },
      ]}
      sorts={[
        { value: "name", label: "Name" },
        { value: "next", label: "Next departure" },
      ]}
      layouts={[
        { value: "list", label: "List", icon: <ListIcon /> },
        { value: "tiles", label: "Tiles", icon: <GridIcon /> },
      ]}
      defaultValue={{
        sort: "name",
        layout: "list",
        filters: { state: ["Late"] },
      }}
      count="4 ferries"
      onValueChange={(view) => console.log(view)}
    />
  );
}
```

## Examples

### Only a search and a button

Leave out what you do not need.

```tsx
<DataToolbar
  searchLabel="Search crew"
  count="24 people"
  end={<Button size="small">Add</Button>}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `DataView` |  | Everything that is set, when you keep it yourself. |
| `defaultValue` | `Partial<DataView>` |  | What is set at the start. |
| `onValueChange` | `(value: DataView) => void` |  | Runs with everything on every change. Use it to filter and sort your rows. |
| `facets` | `readonly DataFacet[]` |  | What people can filter by. |
| `sorts` | `readonly { value: string; label: string }[]` |  | The orders they can choose from. |
| `layouts` | `readonly { value: string; label: string; icon: ReactNode }[]` |  | The ways it can be shown, such as a list and tiles. |
| `count` | `ReactNode` |  | How many rows are left, such as `12 ferries`. Screen readers hear it when it changes. |
| `searchLabel` | `string` |  | What the search field says. An empty text leaves it out. |
| `end` | `ReactNode` |  | Something at the end, such as a Button. |
| `label` | `string` |  | What it is for, for screen readers. |
| `labels` | `Partial<typeof words>` |  | The words on the small parts. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Tab`: To the next part
- `↑  ↓`: Go through a menu
- `Space`: Set a filter, or take it off
- `Escape`: Close the menu

[Back to the docs](README.md)
