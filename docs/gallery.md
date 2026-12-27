# Gallery

A grid of images that fits the width it has.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/gallery-dark.png"><img src="../.github/media/gallery-light.png" alt="Gallery" width="560"></picture>

- Fits as many as there is room for, on any screen
- The same shape for all of them
- A caption and a link for each
- Loads a picture when it comes near

## When to use it

- **Use it when:** People look through pictures and pick one.
- **Use something else when:** One picture matters more than the others. Show it as a Figure.

## Usage

```tsx
import { Gallery } from "kazi-ui";

export function Example() {
  return (
    <Gallery
      label="The harbor"
      items={[
        {
          src: "/photos/pier.jpg",
          alt: "The pier in the morning",
          caption: "North pier",
        },
        {
          src: "/photos/ferry.jpg",
          alt: "A ferry far out",
          caption: "The 09:20",
        },
        { src: "/photos/dusk.jpg", alt: "The bay at dusk", caption: "Dusk" },
      ]}
    />
  );
}
```

## Examples

### Small squares

Closer together, and each one a link.

```tsx
<Gallery
  minWidth={110}
  ratio="1 / 1"
  gap="small"
  items={[
    {
      src: "/photos/pier.jpg",
      alt: "The pier in the morning",
      href: "#pier",
    },
    { src: "/photos/ferry.jpg", alt: "A ferry far out", href: "#ferry" },
    { src: "/photos/dusk.jpg", alt: "The bay at dusk", href: "#dusk" },
    { src: "/photos/fog.jpg", alt: "Fog over the water", href: "#fog" },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `items` | `readonly GalleryItem[]` | `[]` | The pictures, in order. |
| `minWidth` | `number` | `180` | The least a picture is wide, in pixels. As many as fit stand beside each other. |
| `ratio` | `string` | `"4 / 3"` | The shape of each one, such as `1 / 1`. What does not fit is cut off. |
| `gap` | `"small" \| "medium" \| "large"` | `"medium"` | The space between them. |
| `label` | `string` |  | What the pictures are, for screen readers. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<ul>` does.

[Back to the docs](README.md)
