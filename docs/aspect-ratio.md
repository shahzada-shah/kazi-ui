# Aspect Ratio

Keeps an image, a video or a map in a fixed shape.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/aspect-ratio-dark.png"><img src="../.github/media/aspect-ratio-light.png" alt="Aspect Ratio" width="560"></picture>

- Any shape, such as 16 to 9
- Pictures fill it without being stretched
- Keeps its place while a picture loads

## When to use it

- **Use it when:** A map, a film or an element of your own needs a fixed shape.
- **Use something else when:** It is a picture with a line under it. Use Figure from Typography.

## Usage

```tsx
import { AspectRatio } from "kazi-ui";

export function Example() {
  return (
    <AspectRatio ratio="16 / 9">
      <img src="/photos/ferry.jpg" alt="A ferry on the bay" />
    </AspectRatio>
  );
}
```

## Examples

### Shapes

Set `outlined` for a thin line around it.

```tsx
<div className="grid grid-cols-3 items-start gap-4">
  <AspectRatio ratio="1" outlined>
    <img src="/photos/pier.jpg" alt="A pier" />
  </AspectRatio>
  <AspectRatio ratio="3 / 4" outlined>
    <img src="/photos/dusk.jpg" alt="A boat at dusk" />
  </AspectRatio>
  <AspectRatio ratio="4 / 3" outlined>
    <img src="/photos/fog.jpg" alt="A lighthouse in fog" />
  </AspectRatio>
</div>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `ratio` | `string \| number` | `"16 / 9"` | Its shape, such as `16 / 9` or `1`. |
| `outlined` | `boolean` | `false` | A thin line around it. |
| `children` | `ReactNode` |  | What fills it: a picture, a map, a film or an element of your own. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
