# Image Hotspots

Numbered pins on an image, each with a note.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/image-hotspots-dark.png"><img src="../.github/media/image-hotspots-light.png" alt="Image Hotspots" width="560"></picture>

- Pins stand at a percentage, so they fit at every size
- A press opens a small panel with a title and more
- The arrow keys go from pin to pin, and the panel goes along
- Numbers, or icons of yours
- A drawing of yours in place of a picture

## When to use it

- **Use it when:** You explain the parts of one picture.
- **Use something else when:** Each part needs a page. Put links beside the picture.

## Usage

```tsx
import { ImageHotspots } from "kazi-ui";

export function Example() {
  return (
    <ImageHotspots
      src="/photos/ferry.jpg"
      alt="A ferry on its way out"
      ratio="3 / 2"
      spots={[
        {
          id: "bridge",
          x: 50,
          y: 50,
          title: "The bridge",
          content: "Two people steer from here, day and night.",
        },
        {
          id: "deck",
          x: 60,
          y: 60,
          title: "The upper deck",
          content: "Open in summer. The best place to see the harbor.",
        },
        {
          id: "bow",
          x: 39,
          y: 67,
          title: "The bow",
          content: "Cars drive out this way.",
        },
      ]}
    />
  );
}
```

## Examples

### With icons and a line under it

A pin can carry a sign of its own.

```tsx
<ImageHotspots
  src="/photos/pier.jpg"
  alt="A wooden pier"
  ratio="3 / 2"
  caption="The pier at West Bay"
  spots={[
    {
      id: "in",
      x: 40,
      y: 62,
      title: "The way in",
      icon: <LogInIcon />,
      content: "From six in the morning.",
    },
    {
      id: "help",
      x: 66,
      y: 48,
      title: "Help",
      icon: <InfoIcon />,
      content: "Someone is here all day.",
    },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `src` | `string` |  | The address of the picture. |
| `alt` | `string` | `""` | What the whole picture shows, for screen readers. |
| `children` | `ReactNode` |  | Something of your own in place of a picture, such as a drawing. |
| `spots` | `readonly Spot[]` | `[]` | The places on it. |
| `open` | `string \| null` |  | The one that is open, when you keep it yourself. |
| `defaultOpen` | `string \| null` | `null` | The one that is open at the start. |
| `onOpenChange` | `(id: string \| null) => void` |  | Runs when another one is opened, or closed. |
| `ratio` | `string` |  | The shape of the picture, as `"16 / 9"`. Left out, it is as high as it is. |
| `caption` | `ReactNode` |  | A line under the picture. |
| `label` | `string` | `"Places in this picture"` | What the places are, for screen readers. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<figure>` does.

## Keyboard

- `Tab`: To the pins
- `← →`: The pin before, or after
- `Enter`: Open it
- `Escape`: Close it

[Back to the docs](README.md)
