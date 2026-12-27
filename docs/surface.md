# Surface

A plain box in one of the background colors.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/surface-dark.png"><img src="../.github/media/surface-light.png" alt="Surface" width="560"></picture>

- Four levels: the page, a panel, something above it, and a quiet fill
- The colors come from your theme, by name
- Corners and room on the same grid as the rest
- Any element, such as a section or an aside

## When to use it

- **Use it when:** You build something of your own that should look at home here.
- **Use something else when:** It has a title, a picture or buttons at the foot. Use Card.

## Usage

```tsx
import { Surface, Text } from "kazi-ui";

export function Example() {
  return (
    <Surface as="section" aria-label="Next boat">
      <Text>The next boat leaves at 9:40.</Text>
    </Surface>
  );
}
```

## Examples

### The levels

From the page up.

```tsx
<Surface level="background" border className="grid w-full max-w-md gap-3">
  <Text>background</Text>
  <Surface radius={8} padding={12}>
    surface
  </Surface>
  <Surface level="raised" radius={8} padding={12}>
    raised
  </Surface>
  <Surface level="tile" radius={8} padding={12}>
    tile
  </Surface>
</Surface>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `as` | `"div" \| "section" \| "article" \| "aside" \| "header" \| "footer" \| "main"` | `"div"` | The element it is. |
| `level` | `"background" \| "surface" \| "raised" \| "tile"` | `"surface"` | Which of the grays it has: the page, a panel on it, something above a panel, or a quiet fill. |
| `border` | `boolean` |  | A thin line around it. |
| `radius` | `0 \| 6 \| 8 \| 12 \| 16` | `12` | How round it is, in pixels. A theme with square corners still wins. |
| `padding` | `0 \| 4 \| 8 \| 12 \| 16 \| 24` | `16` | The room inside, in pixels. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
