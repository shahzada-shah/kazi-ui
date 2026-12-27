# Theme Switch

Switches between light, dark and the device setting.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/theme-switch-dark.png"><img src="../.github/media/theme-switch-light.png" alt="Theme Switch" width="560"></picture>

- Writes data-theme on the page, and follows the device when asked to
- Two or three choices, with icons or with words
- Every choice has a name, also with only an icon
- Hears of it when something else changes the theme

## When to use it

- **Use it when:** People can choose how your app looks.
- **Use something else when:** It turns one other setting on or off. Use Switch.

## Usage

```tsx
"use client";

import { ThemeSwitch } from "kazi-ui";

export function Example() {
  // Your app keeps the choice. Give it back as defaultValue the next time.

  return (
    <ThemeSwitch
      onValueChange={(theme) => localStorage.setItem("theme", theme)}
    />
  );
}
```

## Examples

### With words

For a page of settings.

```tsx
<ThemeSwitch showLabels size="medium" defaultValue="system" />
```

### Only two

Without the device.

```tsx
<ThemeSwitch system={false} defaultValue="dark" />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `"light" \| "dark" \| "system"` |  | What is chosen, when you keep it yourself. |
| `defaultValue` | `"light" \| "dark" \| "system"` |  | What is chosen at the start. Left out, it is what the page already shows. |
| `onValueChange` | `(value: ThemeChoice) => void` |  | Called with the choice. Save it here, and give it back the next time. |
| `system` | `boolean` | `true` | Offers to follow the device too. |
| `apply` | `boolean` | `true` | Writes `data-theme` on the page. Turn it off to do that yourself. |
| `showLabels` | `boolean` | `false` | Shows the words beside the icons. |
| `label` | `string` | `"Theme"` | What is being chosen, for screen readers. |
| `labels` | `Partial<Record<ThemeChoice, string>>` |  | What the choices are called. |
| `size` | `"small" \| "medium" \| "large"` | `"small"` | How large it is. |
| `disabled` | `boolean` | `false` | Off: it can be seen, and not used. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `←  →`: Go to another choice
- `Space, Enter`: Pick it

[Back to the docs](README.md)
