# Coverflow

Covers that turn to the front one at a time.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/coverflow-dark.png"><img src="../.github/media/coverflow-light.png" alt="Coverflow" width="560"></picture>

- Drag, press a cover, or use the arrow keys
- Pictures, or anything you draw yourself
- The turn, the size and the speed are yours
- Without movement for people who ask for less

## When to use it

- **Use it when:** The covers are what people know: albums, issues, books.
- **Use something else when:** People compare them or look for one. Use a Gallery.

## Usage

```tsx
import { Coverflow } from "kazi-ui";

export function Example() {
  return (
    <Coverflow
      label="Issues"
      defaultValue={1}
      covers={[
        { id: "1", title: "The pier", detail: "Spring", image: "/photos/pier.jpg" },
        {
          id: "2",
          title: "Night boats",
          detail: "Summer",
          image: "/photos/dusk.jpg",
        },
        { id: "3", title: "Far out", detail: "Fall", image: "/photos/ferry.jpg" },
        { id: "4", title: "Fog", detail: "Winter", image: "/photos/fog.jpg" },
      ]}
    />
  );
}
```

## Examples

### Books

Another shape, and covers without pictures.

```tsx
<Coverflow
  label="Books"
  defaultValue={2}
  coverWidth={130}
  ratio="2 / 3"
  turn={40}
  covers={[
    { id: "a", title: "Tides" },
    { id: "b", title: "Harbors" },
    { id: "c", title: "Knots" },
    { id: "d", title: "Lights" },
    { id: "e", title: "Charts" },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `covers` | `readonly Cover[]` | `[]` | The covers, in order. |
| `label` | `string` | `"Covers"` | What they are, for screen readers. |
| `value` | `number` |  | The one in front, from 0, when you keep it yourself. |
| `defaultValue` | `number` | `0` | The one in front at the start. |
| `onValueChange` | `(index: number) => void` |  | Runs with the one that comes to the front. |
| `onOpen` | `(cover: Cover) => void` |  | Runs with the one in front when someone presses it. |
| `coverWidth` | `number` | `180` | How wide a cover is, in pixels. |
| `ratio` | `string` | `"1 / 1"` | The shape of a cover, such as `3 / 4`. |
| `turn` | `number` | `52` | How far the ones at the side turn away, in degrees. |
| `speed` | `number` | `420` | How long a step takes, in milliseconds. |
| `labels` | `{ previous?: string; next?: string }` |  | What the two buttons are called. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `← →`: The cover before or after
- `Home End`: The first or the last

[Back to the docs](README.md)
