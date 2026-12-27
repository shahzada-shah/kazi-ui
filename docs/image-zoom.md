# Image Zoom

Enlarges an image where it is clicked, or under a round lens.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/image-zoom-dark.png"><img src="../.github/media/image-zoom-light.png" alt="Image Zoom" width="560"></picture>

- A press goes closer, at the point that was pressed
- Drag it around while it is larger
- Or a round glass that shows what is under it
- Plus, minus, 0 and the arrow keys do the same
- A larger picture loads only when people go closer
- Says so when the picture did not load

## When to use it

- **Use it when:** The small things in a picture matter, as on a map or a product.
- **Use something else when:** There are many pictures to look through. Use Gallery.

## Usage

```tsx
import { ImageZoom } from "kazi-ui";

export function Example() {
  return (
    <ImageZoom
      src="/photos/pier.jpg"
      alt="A wooden pier at first light"
      ratio="3 / 2"
    />
  );
}
```

## Examples

### With a glass

Move over the picture, or press Enter and use the arrow keys.

```tsx
<ImageZoom
  mode="glass"
  step={3}
  src="/photos/ferry.jpg"
  alt="A ferry on its way out"
  ratio="3 / 2"
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `src` | `string` |  | The address of the picture. |
| `alt` | `string` | `""` | What it shows, for screen readers. |
| `large` | `string` | `src` | A larger one to look at up close. Left out, it is the same picture. |
| `mode` | `"zoom" \| "glass"` | `"zoom"` | Makes the picture itself larger, or shows a round glass over it. |
| `max` | `number` | `5` | The most it gets larger. |
| `step` | `number` | `2.5` | How much larger a click makes it, and how strong the glass is. |
| `ratio` | `string` | `"4 / 3"` | The shape of the frame, as `"4 / 3"`. |
| `glassSize` | `number` | `150` | How wide the glass is, in pixels. |
| `hideControls` | `boolean` | `false` | Leaves out the buttons. The keys and the pointer still work. |
| `onZoomChange` | `(zoom: number) => void` |  | Runs when it gets larger or smaller. |
| `labels` | `Partial<typeof words>` |  | What the buttons are called. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `+  −`: Larger, smaller
- `0`: As it was
- `← → ↑ ↓`: Move over the picture
- `Enter`: Go closer, or back
- `Escape`: Put the glass away

[Back to the docs](README.md)
