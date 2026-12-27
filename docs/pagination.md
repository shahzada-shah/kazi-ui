# Pagination

Links to the pages of a long list.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/pagination-dark.png"><img src="../.github/media/pagination-light.png" alt="Pagination" width="560"></picture>

- Previous, next and the pages around this one
- Always as wide, so nothing moves under the pointer
- Side by side, on one surface, or only a count
- A mark that slides to the current page
- Buttons, or links with an address of their own

## When to use it

- **Use it when:** A list is too long for one page, and people come back to a place in it.
- **Use something else when:** People read from top to bottom and never go back. A button that loads more is simpler.

## Usage

```tsx
"use client";

import { Pagination } from "kazi-ui";

export function Example() {
  return (
    <Pagination pages={12} defaultValue={4} onValueChange={(page) => console.log(page)} />
  );
}
```

## Examples

### On one surface

Under a table, or in a toolbar.

```tsx
<Pagination variant="group" pages={5} defaultValue={2} />
```

### Only where they are

For a phone, or beside other things.

```tsx
<Pagination variant="compact" size="small" pages={48} defaultValue={3} />
```

### Links

Each page gets an address, so it can be shared and opened in a new tab.

```tsx
<Pagination pages={9} value={3} href={(page) => `#page-${page}`} />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `pages` | `number` | `1` | How many pages there are. |
| `value` | `number` |  | The page people are on, from 1, when you keep it yourself. |
| `defaultValue` | `number` | `1` | The page they start on. |
| `onValueChange` | `(page: number) => void` |  | Runs with the page someone goes to. |
| `href` | `(page: number) => string` |  | Makes each page a link, for pages with an address of their own. |
| `variant` | `"plain" \| "group" \| "compact"` | `"plain"` | Numbers side by side, the same on one surface, or only where they are. |
| `around` | `number` | `1` | How many pages show on each side of this one. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large the buttons are. |
| `labels` | `{ previous?: string; next?: string; page?: (page: number) => string }` |  | The words screen readers hear. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<nav>` does.

## Keyboard

- `Tab`: Go to the next button
- `Enter`: Go to that page

[Back to the docs](README.md)
