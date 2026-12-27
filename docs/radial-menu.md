# Radial Menu

A right-click menu laid out in a circle.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/radial-menu-dark.png"><img src="../.github/media/radial-menu-light.png" alt="Radial Menu" width="560"></picture>

- Every action is equally near
- The middle says what the one you are on does
- Opened by keyboard, or with less motion, it is a list
- Numbers pick one at once
- Keys of your own open it from anywhere

## When to use it

- **Use it when:** A few actions with clear icons are used often, such as on a map or a drawing.
- **Use something else when:** There are more than nine, or they need words. Use Dropdown.

## Usage

```tsx
import { RadialMenu } from "kazi-ui";
import {
  EditIcon,
  LinkIcon,
  PlusIcon,
  StarIcon,
  TrashIcon,
} from "kazi-ui/icons";

export function Example() {
  return (
    <RadialMenu
      label="Pier"
      items={[
        { label: "Add a stop", icon: <PlusIcon /> },
        { label: "Save", icon: <StarIcon /> },
        { label: "Share", icon: <LinkIcon /> },
        { label: "Write a note", icon: <EditIcon /> },
        { label: "Remove", icon: <TrashIcon />, danger: true },
      ]}
    />
  );
}
```

## Examples

### As a list

The same actions, always under each other.

```tsx
<RadialMenu
  layout="list"
  label="Ferry"
  items={[
    { label: "Follow", icon: <BellIcon /> },
    { label: "See the route", icon: <GlobeIcon /> },
    { label: "Report", icon: <FlagIcon />, danger: true },
  ]}
/>
```

### With keys

Hold Alt and press Q.

```tsx
<RadialMenu
  shortcut="Alt+Q"
  label="Map"
  items={[
    { label: "Closer", icon: <PlusIcon /> },
    { label: "Farther", icon: <MinusIcon /> },
    { label: "Find me", icon: <PinIcon /> },
    { label: "Search", icon: <SearchIcon /> },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `items` | `readonly Item[]` | `[]` | What can be done, up to nine. The first is at the top. |
| `children` | `ReactElement` |  | What opens it: one element that can be pressed, such as a Button. |
| `shortcut` | `string` |  | Keys that open it from anywhere on the page, such as `Alt+Q`. |
| `layout` | `"auto" \| "circle" \| "list"` | `"auto"` | In a circle, or as a list. Left out, it is a list for the keyboard and for people who prefer less motion. |
| `onOpenChange` | `(open: boolean) => void` |  | Called when it opens or closes. |
| `label` | `string` | `"Actions"` | What it is for, for screen readers. |
| `className` | `string` |  | Your own classes for the menu. |
| `style` | `CSSProperties` |  | Styles of your own, on the outer element. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

## Keyboard

- `↑ ↓ ← →`: Go around
- `1 to 9`: Pick that one
- `Esc`: Close it

[Back to the docs](README.md)
