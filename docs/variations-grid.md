# Variations Grid

Two to four generated results side by side, to choose from.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/variations-grid-dark.png"><img src="../.github/media/variations-grid-light.png" alt="Variations Grid" width="560"></picture>

- Pictures, layouts or drafts
- One can be chosen, as with radio buttons
- A heart for the ones people like
- One can be made again while the others stay
- One that is on its way shows that

## When to use it

- **Use it when:** A model gives more than one result, and people pick.
- **Use something else when:** They compare facts. Use Decision Matrix.

## Usage

```tsx
"use client";

import { VariationsGrid } from "kazi-ui";

export function Example() {
  return (
    <VariationsGrid
      label="Posters"
      defaultValue="b"
      defaultFavorites={["b"]}
      onRegenerate={() => {}}
      items={[
        {
          id: "a",
          picture: "/photos/pier.jpg",
          alt: "A long pier in the morning",
        },
        { id: "b", picture: "/photos/ferry.jpg", alt: "A ferry on the water" },
      ]}
    />
  );
}
```

## Examples

### Drafts

Words in place of pictures.

```tsx
<VariationsGrid
  ratio="2 / 1"
  items={[
    {
      id: "a",
      name: "Short",
      content: "The last ferry is late. It leaves at 23:45.",
    },
    {
      id: "b",
      name: "Warm",
      content:
        "Take your time tonight. The last ferry waits for you until 23:45.",
    },
    { id: "c", name: "Formal", busy: true },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `items` | `readonly Item[]` | `[]` | Two to four of them. |
| `value` | `string \| null` |  | The one that is chosen, when you keep it yourself. |
| `defaultValue` | `string \| null` | `null` | The one that is chosen at the start. |
| `onValueChange` | `(id: string) => void` |  | Runs when another one is chosen. |
| `favorites` | `readonly string[]` |  | The ones people like, when you keep them yourself. |
| `defaultFavorites` | `readonly string[]` |  | The ones people like at the start. |
| `onFavoritesChange` | `(ids: readonly string[]) => void` |  | Runs when they change. With it, or with a start, each one gets a heart. |
| `onRegenerate` | `(id: string) => void` |  | Makes one of them again. Without it, there is no button for that. |
| `ratio` | `string` | `"4 / 3"` | The shape of each, such as `4 / 3`. |
| `label` | `string` | `"Variations"` | What is chosen, for screen readers. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `← →`: Choose another one
- `Tab`: To the buttons under each

[Back to the docs](README.md)
