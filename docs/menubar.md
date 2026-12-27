# Menubar

File, Edit and View menus for a desktop-like app.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/menubar-dark.png"><img src="../.github/media/menubar-light.png" alt="Menubar" width="560"></picture>

- Menus side by side, with groups, icons and the keys that do the same
- Move across with one menu open, and the next one opens
- Arrow keys go across the bar and into the menus, letters jump to a row
- Three sizes, on a surface of its own or on the page

## When to use it

- **Use it when:** An app works like one on a computer: a writing tool, a drawing tool.
- **Use something else when:** It leads to pages. Use Navbar.

## Usage

```tsx
import { Menubar } from "kazi-ui";

export function Example() {
  return (
    <Menubar
      label="Document"
      menus={[
        {
          label: "File",
          items: [
            { label: "New", keys: "⌘N" },
            { label: "Open", keys: "⌘O" },
            "line",
            { label: "Print", keys: "⌘P" },
          ],
        },
        {
          label: "Edit",
          items: [
            { label: "Undo", keys: "⌘Z" },
            { label: "Redo", keys: "⇧⌘Z", disabled: true },
            "line",
            { label: "Delete all", danger: true },
          ],
        },
        {
          label: "View",
          items: [{ label: "Full screen" }, { label: "Side panel" }],
        },
      ]}
    />
  );
}
```

## Examples

### On the page

Without a surface, for the top of a window.

```tsx
<Menubar
  variant="plain"
  size="small"
  menus={[
    {
      label: "Chart",
      items: [{ label: "Copy the numbers" }, { label: "Save a picture" }],
    },
    { label: "Help", items: [{ label: "Keys", keys: "?" }] },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `menus` | `readonly Menu<Item>[]` | `[]` | The menus, from the first to the last. |
| `label` | `string` | `"Menu"` | What it belongs to, for screen readers. |
| `variant` | `"card" \| "plain"` | `"card"` | On a surface of its own, or on the page. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Left, Right`: Goes to the next menu
- `Down, Enter, Space`: Opens a menu and goes into it
- `Letters`: Goes to the row that starts with them
- `Escape`: Closes the menu

[Back to the docs](README.md)
