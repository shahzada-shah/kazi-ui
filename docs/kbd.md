# Kbd

A keyboard shortcut, drawn as keys.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/kbd-dark.png"><img src="../.github/media/kbd-light.png" alt="Kbd" width="560"></picture>

- One key, or several at once
- Splits signs such as ⌘ and ⇧ by itself
- The same caps a Tooltip has
- Words of your own for screen readers

## When to use it

- **Use it when:** You tell people which keys to press, in a text, a menu or a list of shortcuts.
- **Use something else when:** The keys belong to a button people can see. Give them to a Tooltip on it.

## Usage

```tsx
import { Kbd } from "kazi-ui";

export function Example() {
  return (
    <Kbd keys="⌘K" label="Command K" />
  );
}
```

## Examples

### Names of keys

Put spaces between keys that have names.

```tsx
<Kbd keys="Ctrl Shift P" />
<Kbd keys="Esc" />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `keys` | `string` | `""` | The keys, such as `⌘K`, or with spaces between them, such as `Ctrl Shift P`. |
| `label` | `string` |  | How a screen reader says it, such as "Command K". |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<span>` does.

[Back to the docs](README.md)
