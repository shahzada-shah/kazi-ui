# Icon Picker

A searchable grid of icons.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/icon-picker-dark.png"><img src="../.github/media/icon-picker-light.png" alt="Icon Picker" width="560"></picture>

- Finds icons by name and by other words for them
- Only one group, when you want
- See them outlined, solid or in two tones
- Arrow keys go through the grid
- You say which icons are in it, so nobody loads more than they need

## When to use it

- **Use it when:** People choose a sign for something of theirs, such as a folder.
- **Use something else when:** There are five to choose from. Use Choice Tiles.

## Usage

```tsx
"use client";

import { IconPicker } from "kazi-ui";
import { iconRegistry } from "kazi-ui/icons/dynamic";
import { iconMeta } from "kazi-ui/icons/meta";

export function Example() {
  return (
    <IconPicker
      icons={iconRegistry}
      catalog={iconMeta}
      defaultValue="Bell"
      onValueChange={(name) => console.log(name)}
    />
  );
}
```

## Examples

### A few of your own

Without the menus.

```tsx
<IconPicker
  hidePreview
  height="8rem"
  icons={{
    Bell: BellIcon,
    Star: StarIcon,
    Heart: HeartIcon,
    Flag: FlagIcon,
    Home: HomeIcon,
  }}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `icons` | `Readonly<Record<string, PickableIcon>>` | `{}` | The icons to pick from, by name: `iconRegistry`, or a few of your own. |
| `catalog` | `readonly PickableEntry[]` |  | Their categories and other words for them, such as `iconMeta` from `kazi-ui/icons/meta`. |
| `value` | `string \| null` |  | The name of the one that is picked, when you keep it yourself. |
| `defaultValue` | `string \| null` | `null` | The one that is picked at the start. |
| `onValueChange` | `(name: string) => void` |  | Runs with the name of the one that was picked. |
| `defaultPreview` | `Partial<IconPreview>` |  | How they are drawn at the start. |
| `hidePreview` | `boolean` | `false` | Leaves out the menus for how they are drawn. |
| `height` | `string` | `"18rem"` | How high the list is. |
| `label` | `string` | `"Icons"` | What it is, for screen readers. |
| `variant` | `"card" \| "plain"` | `"card"` | A panel with a line around it, or without one for inside a Popover. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Arrow keys`: Through the grid
- `Enter, Space`: Pick one
- `Home, End`: The first or the last

[Back to the docs](README.md)
