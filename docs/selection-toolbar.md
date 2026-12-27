# Selection Toolbar

Actions for the selected rows of a list or table.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/selection-toolbar-dark.png"><img src="../.github/media/selection-toolbar-light.png" alt="Selection Toolbar" width="560"></picture>

- Comes with the first one, and goes with the last
- Says how many there are, also to screen readers
- At the foot of the page, or where you put it
- Escape lets go of the selection

## When to use it

- **Use it when:** People pick several rows or pictures, and do one thing with all of them.
- **Use something else when:** The actions are always there. Use Toolbar.

## Usage

```tsx
"use client";

import { useState } from "react";
import { SelectionToolbar } from "kazi-ui";
import { ArchiveIcon, ArrowRightIcon, TrashIcon } from "kazi-ui/icons";

export function Example() {
  const [selected, setSelected] = useState(["heron", "tern"]);

  return (
    <SelectionToolbar
      count={selected.length}
      onClear={() => setSelected([])}
      actions={[
        { label: "Move", icon: <ArrowRightIcon /> },
        { label: "Archive", icon: <ArchiveIcon /> },
        { label: "Delete", icon: <TrashIcon />, danger: true },
      ]}
    />
  );
}
```

## Examples

### In its place

Above a list, with nothing to clear.

```tsx
<SelectionToolbar
  placement="inline"
  count={12}
  actions={[
    { label: "Download", icon: <DownloadIcon /> },
    { label: "Copy", icon: <CopyIcon /> },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `count` | `number` | `0` | How many are selected. It shows while there is at least one. |
| `actions` | `readonly Action[]` |  | What can be done with all of them. |
| `onClear` | `() => void` |  | Runs when someone lets go of the selection. Escape inside of it does the same. |
| `placement` | `"page" \| "inline"` | `"page"` | Over the page at its foot, or where you put it. |
| `countLabel` | `(count: number) => string` | `(all) => `${all.toLocaleString("en-US")} selected`` | Says how many are selected. |
| `clearLabel` | `string` | `"Clear the selection"` | What the cross is called, for screen readers. |
| `label` | `string` | `"Selection"` | What the bar is, for screen readers. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Tab`: Go through the actions
- `Esc`: Let go of the selection

[Back to the docs](README.md)
