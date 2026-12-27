# Dock

A bar of icons at the bottom of an app.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/dock-dark.png"><img src="../.github/media/dock-light.png" alt="Dock" width="560"></picture>

- The name of each shows beside it, and a screen reader says it
- A dot and a fill for where people are
- Counts for what is waiting
- In a row or a column
- One size for every icon. They never grow under the pointer

## When to use it

- **Use it when:** An app has four to eight places or tools that people use all the time.
- **Use something else when:** The icons need words to be understood. Use Sidebar or Bottom Navigation.

## Usage

```tsx
import { Dock } from "kazi-ui";
import {
  CalendarIcon,
  MapPinIcon,
  MessageIcon,
  ReceiptIcon,
  SettingsIcon,
} from "kazi-ui/icons";

export function Example() {
  return (
    <Dock
      label="Harbor"
      items={[
        { label: "Map", icon: <MapPinIcon />, current: true },
        { label: "Tickets", icon: <ReceiptIcon />, count: 2 },
        { label: "Calendar", icon: <CalendarIcon /> },
        { label: "Messages", icon: <MessageIcon /> },
        { label: "Settings", icon: <SettingsIcon /> },
      ]}
    />
  );
}
```

## Examples

### In a column

For the side of a page. The names show beside it.

```tsx
<Dock
  direction="column"
  size="small"
  label="Tools"
  items={[
    { label: "Move", icon: <CursorIcon />, current: true },
    { label: "Draw", icon: <EditIcon /> },
    { label: "Measure", icon: <TargetIcon /> },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `items` | `readonly DockItem[]` | `[]` | The tools, each with an icon and a name. |
| `direction` | `"row" \| "column"` | `"row"` | Beside each other, or on top of each other. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `label` | `string` | `"Dock"` | What it is, for screen readers. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<nav>` does.

## Keyboard

- `Arrow keys`: Goes to the next icon
- `Home, End`: Goes to the first or the last

[Back to the docs](README.md)
