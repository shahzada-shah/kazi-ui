# Toolbar

A bar of tools that act on the same document or selection.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/toolbar-dark.png"><img src="../.github/media/toolbar-light.png" alt="Toolbar" width="560"></picture>

- Buttons, toggles, menus and lines between them
- Tab goes to it once, the arrow keys go through it
- Side by side or stacked
- On a surface of its own or on the page

## When to use it

- **Use it when:** Several small tools work on one thing: a text, a picture, a map.
- **Use something else when:** The buttons are separate choices, like Save and Cancel. Put them beside each other.

## Usage

```tsx
import { Button, ToggleButton, Toolbar, ToolbarSeparator } from "kazi-ui";
import { BoldIcon, ItalicIcon, LinkIcon, UnderlineIcon } from "kazi-ui/icons";

export function Example() {
  return (
    <Toolbar label="Text">
      <ToggleButton
        size="small"
        variant="quiet"
        icon={<BoldIcon />}
        aria-label="Bold"
        defaultPressed
      />
      <ToggleButton
        size="small"
        variant="quiet"
        icon={<ItalicIcon />}
        aria-label="Italic"
      />
      <ToggleButton
        size="small"
        variant="quiet"
        icon={<UnderlineIcon />}
        aria-label="Underline"
      />
      <ToolbarSeparator />
      <Button
        size="small"
        variant="quiet"
        icon={<LinkIcon />}
        aria-label="Add a link"
      />
      <Button size="small" variant="quiet">
        Comment
      </Button>
    </Toolbar>
  );
}
```

## Examples

### Stacked

Down the side of a canvas.

```tsx
<Toolbar vertical label="Draw">
  <Button
    size="small"
    variant="quiet"
    icon={<CursorIcon />}
    aria-label="Pick"
  />
  <Button
    size="small"
    variant="quiet"
    icon={<EditIcon />}
    aria-label="Draw"
  />
  <ToolbarSeparator />
  <Button
    size="small"
    variant="quiet"
    icon={<UndoIcon />}
    aria-label="Undo"
  />
</Toolbar>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` | `"Tools"` | What it works on, for screen readers. |
| `children` | `ReactNode` |  | Buttons, toggles and separators. |
| `variant` | `"card" \| "plain"` | `"card"` | On a surface of its own, or on the page. |
| `vertical` | `boolean` | `false` | Puts them under each other. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Left, Right`: Goes to the next tool. Up and down when it is stacked
- `Home, End`: Goes to the first or the last

[Back to the docs](README.md)
