# Preview Rail

A large image with thumbnails beside it.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/preview-rail-dark.png"><img src="../.github/media/preview-rail-light.png" alt="Preview Rail" width="560"></picture>

- Press a small one, or use the arrows
- The current one has a thick line, and stays in view
- The strip can stand at the side
- Words under it, and a count

## When to use it

- **Use it when:** People look at a few pictures of the same thing.
- **Use something else when:** They move on by themselves. Use Carousel.

## Usage

```tsx
import { PreviewRail } from "kazi-ui";

export function Example() {
  return (
    <PreviewRail
      items={[
        {
          id: "ferry",
          src: "/photos/ferry.jpg",
          alt: "A ferry",
          caption: "The Bay line at noon",
        },
        {
          id: "pier",
          src: "/photos/pier.jpg",
          alt: "A pier",
          caption: "The north pier",
        },
        {
          id: "dusk",
          src: "/photos/dusk.jpg",
          alt: "The bay at dusk",
          caption: "The last boat",
        },
        {
          id: "fog",
          src: "/photos/fog.jpg",
          alt: "A lighthouse in fog",
          caption: "Fog at the lighthouse",
        },
      ]}
    />
  );
}
```

## Examples

### At the side

For a wide place.

```tsx
<PreviewRail
  side="start"
  ratio="16 / 9"
  className="max-w-md"
  items={[
    { id: "dusk", src: "/photos/dusk.jpg", alt: "The bay at dusk" },
    { id: "fog", src: "/photos/fog.jpg", alt: "A lighthouse in fog" },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `items` | `readonly PreviewItem[]` | `[]` | The pictures, in order. |
| `value` | `string` |  | The one that shows large, by its id, when you keep it yourself. |
| `defaultValue` | `string` |  | The one that shows at the start. |
| `onValueChange` | `(id: string) => void` |  | Called with the id of the one that is shown. |
| `ratio` | `string` | `"4 / 3"` | The shape of the large one. |
| `side` | `"bottom" \| "start"` | `"bottom"` | The strip stands under it, or at its start. |
| `label` | `string` | `"Pictures"` | What the pictures are, for screen readers. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Arrow keys`: Go to the next picture
- `Home, End`: Go to the first or the last

[Back to the docs](README.md)
