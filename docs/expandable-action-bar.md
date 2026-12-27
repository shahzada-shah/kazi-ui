# Expandable Action Bar

Icon buttons that widen to show their label.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/expandable-action-bar-dark.png"><img src="../.github/media/expandable-action-bar-light.png" alt="Expandable Action Bar" width="560"></picture>

- The one under the pointer or the keyboard opens to its words
- The bar never changes its width, so nothing slips away
- One of them always shows its words
- One stop for Tab, and arrow keys inside
- Buttons or links

## When to use it

- **Use it when:** A few actions belong together, and there is little room.
- **Use something else when:** People need to see all the words at once. Use Button Group.

## Usage

```tsx
"use client";

import { ExpandableActionBar } from "kazi-ui";
import { CopyIcon, DownloadIcon, EditIcon, TrashIcon } from "kazi-ui/icons";

export function Example() {
  return (
    <ExpandableActionBar
      label="This picture"
      items={[
        { label: "Edit", icon: <EditIcon />, onPress: () => console.log("Edit") },
        { label: "Copy", icon: <CopyIcon />, onPress: () => console.log("Copy") },
        { label: "Download", icon: <DownloadIcon />, onPress: () => console.log("Download") },
        { label: "Delete", icon: <TrashIcon />, danger: true, onPress: () => console.log("Delete") },
      ]}
    />
  );
}
```

## Examples

### Small

Another one rests open.

```tsx
<ExpandableActionBar
  size="small"
  rest={1}
  label="Trip"
  items={[
    { label: "Back", icon: <ArrowLeftIcon /> },
    { label: "Play", icon: <PlayIcon /> },
    { label: "Stop", icon: <StopIcon />, disabled: true },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `items` | `readonly Item[]` | `[]` | What can be done, each with an icon and a word or two. |
| `rest` | `number` | `0` | The one that shows its words while nobody is there. Left out, it is the first. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `label` | `string` | `"Actions"` | What the actions are about, for screen readers. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `←  →`: The one beside it
- `Enter`: Do it

[Back to the docs](README.md)
