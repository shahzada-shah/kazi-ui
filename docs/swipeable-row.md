# Swipeable Row

A list row with actions behind it, reached by swiping.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/swipeable-row-dark.png"><img src="../.github/media/swipeable-row-light.png" alt="Swipeable Row" width="560"></picture>

- Swipe it with a finger or the mouse
- A button does the same, for the keyboard and for everyone else
- Icons, and red for what takes something away
- Escape closes it

## When to use it

- **Use it when:** A list on a phone, with one to three things to do for each row.
- **Use something else when:** There are more. Use Dropdown.

## Usage

```tsx
import { SwipeableRow } from "kazi-ui";
import { BellIcon, TrashIcon } from "kazi-ui/icons";

export function Example() {
  return (
    <SwipeableRow
      label="Bay line, 09:20"
      actions={[
        { label: "Mute", icon: <BellIcon /> },
        { label: "Delete", icon: <TrashIcon />, danger: true },
      ]}
    >
      <p className="font-medium">Bay line, 09:20</p>
      <p className="text-black/60 dark:text-white/60">From pier 4</p>
    </SwipeableRow>
  );
}
```

## Examples

### One action

The row can hold anything, also links and buttons.

```tsx
<SwipeableRow
  label="Coast line"
  className="max-w-sm"
  actions={[{ label: "Save", icon: <BookmarkIcon /> }]}
>
  Coast line
</SwipeableRow>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `children` | `ReactNode` |  | The row itself. |
| `actions` | `readonly SwipeAction[]` | `[]` | What can be done with it. They show once it is swiped, or with its button. |
| `label` | `string` | `"row"` | What the row is, for screen readers. |
| `variant` | `"card" \| "plain"` | `"card"` | A card, or a row in something of your own. |
| `onOpenChange` | `(open: boolean) => void` |  | Runs when the actions show or go away. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Enter, Space`: Shows and hides the actions
- `Tab`: Goes to them while they show
- `Escape`: Hides them

[Back to the docs](README.md)
