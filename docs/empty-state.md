# Empty State

What to show in place of a list that has nothing in it yet.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/empty-state-dark.png"><img src="../.github/media/empty-state-light.png" alt="Empty State" width="560"></picture>

- A title, a line about it, an icon and a button
- Three sizes, for a page or a small card
- A dashed line, for a place where something goes
- The title is a real heading, at the level you need

## When to use it

- **Use it when:** A list, a search or a page has nothing in it.
- **Use something else when:** It is still loading. Use Skeleton.

## Usage

```tsx
import { Button, EmptyState } from "kazi-ui";
import { ReceiptIcon } from "kazi-ui/icons";

export function Example() {
  return (
    <EmptyState
      icon={<ReceiptIcon />}
      title="No tickets yet"
      action={<Button size="small">Book a trip</Button>}
    >
      The tickets you buy show here, also without a connection.
    </EmptyState>
  );
}
```

## Examples

### In a card

Small, with a dashed line.

```tsx
<EmptyState size="small" variant="outline" title="No boats after 23:00">
  Try another day.
</EmptyState>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"Nothing here yet"` | What is not there, in a few words. |
| `children` | `ReactNode` |  | Why, or what to do about it. |
| `icon` | `ReactNode` |  | A small picture above the title. |
| `action` | `ReactNode` |  | One thing to press, such as a Button. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `variant` | `"plain" \| "outline"` | `"plain"` | A dashed line around it, for a place where something goes, or nothing. |
| `level` | `2 \| 3 \| 4 \| 5 \| 6` | `3` | The level of the title, for screen readers. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
