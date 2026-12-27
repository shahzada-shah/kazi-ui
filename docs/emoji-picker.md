# Emoji Picker

Emoji in eight groups, with search.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/emoji-picker-dark.png"><img src="../.github/media/emoji-picker-light.png" alt="Emoji Picker" width="560"></picture>

- Eight groups, with a button for each
- Finds them by name, and by what they stand for
- Arrow keys in every direction
- Drawn by the device, so there are no pictures to load

## When to use it

- **Use it when:** People add one to a message or a title.
- **Use something else when:** They only react with a few. Use Reaction Button.

## Usage

```tsx
"use client";

import { EmojiPicker } from "kazi-ui";

export function Example() {
  return (
    <EmojiPicker onPick={(emoji) => console.log(emoji)} />
  );
}
```

## Examples

### Fewer in a row

For a narrow place.

```tsx
<EmojiPicker columns={6} className="max-w-60" />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `onPick` | `(emoji: string, name: string) => void` |  | Runs with the one that was picked, and its name. |
| `label` | `string` | `"Emoji"` | What it is, for screen readers. |
| `labels` | `Partial<Record<EmojiGroup \| "search" \| "nothing", string>>` |  | The words it shows, for another language. |
| `columns` | `number` | `8` | How many stand beside each other. |
| `variant` | `"card" \| "plain"` | `"card"` | A panel with a line around it, or only the list, for a panel of your own. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Arrow keys`: Go from one to the next
- `PageUp, PageDown`: Go five lines
- `Enter in the field`: Picks the first one found

[Back to the docs](README.md)
