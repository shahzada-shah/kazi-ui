# Pinned List

A list where favorites can be pinned to the top.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/pinned-list-dark.png"><img src="../.github/media/pinned-list-light.png" alt="Pinned List" width="560"></picture>

- A pin on each row, that shows on hover and always on a phone
- The row glides from one part to the other
- The focus goes along with the row
- Rows can be links or buttons
- Screen readers hear what was pinned
- Three sizes

## When to use it

- **Use it when:** People come back to the same few of many.
- **Use something else when:** Everyone sees the same order. Use List Group.

## Usage

```tsx
"use client";

import { PinnedList } from "kazi-ui";

export function Example() {
  return (
    <PinnedList
      label="Routes"
      defaultValue={["north"]}
      items={[
        {
          id: "north",
          label: "North Pier",
          hint: "Every 30 minutes",
          detail: "9:30",
        },
        { id: "old", label: "Old Harbor", hint: "Every hour", detail: "10:00" },
        {
          id: "south",
          label: "South Lock",
          hint: "Three a day",
          detail: "11:15",
        },
        { id: "east", label: "East Quay", hint: "In summer", detail: "12:40" },
      ]}
      onValueChange={(pinned) => console.log(pinned)}
    />
  );
}
```

## Examples

### Nothing pinned yet

It says what the pins are for.

```tsx
<PinnedList
  size="small"
  pinTo="top"
  empty="Pin a channel to keep it here"
  labels={{ all: "Channels" }}
  items={["Night crew", "Repairs", "Weather"].map((label) => ({
    id: label,
    label,
    icon: <HashIcon />,
  }))}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `items` | `readonly PinnedListItem[]` | `[]` | The rows, in the order they have while they are not pinned. |
| `value` | `readonly string[]` |  | The pinned ones by their id, in their order, when you keep them yourself. |
| `defaultValue` | `readonly string[]` | `[]` | The pinned ones at the start. |
| `onValueChange` | `(pinned: readonly string[]) => void` |  | Runs when one is pinned or let go. |
| `label` | `string` | `"List"` | What the rows have in common, for screen readers. |
| `labels` | `Partial<typeof words>` |  | The words over the two parts, and on the button. |
| `pinTo` | `"end" \| "top"` | `"end"` | Where one goes that is pinned: to the end of the pinned ones, or to the top. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large the rows are. |
| `empty` | `ReactNode` |  | What it says where nothing is pinned. Left out, that part is not there. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Tab`: To the next row or pin
- `Space`: Pin it, or let it go

[Back to the docs](README.md)
