# Logo Wall

Logos in one color and at one height.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/logo-wall-dark.png"><img src="../.github/media/logo-wall-light.png" alt="Logo Wall" width="560"></picture>

- Pictures are painted in the color of quiet words, in light and dark
- Drawings of yours, or only names
- One height, and a scale for the ones that look too large
- In a grid, in a grid with fine lines, or passing by
- Links that light up on hover
- Each one has a name for screen readers

## When to use it

- **Use it when:** You show who you work with, or what you work with.
- **Use something else when:** They are pictures to look at. Use Gallery.

## Usage

```tsx
import { LogoWall } from "kazi-ui";

export function Example() {
  return (
    <LogoWall
      label="Works with"
      logos={[
        { name: "React" },
        { name: "Next.js" },
        { name: "Vite" },
        { name: "Astro" },
        { name: "Remix" },
        { name: "Tailwind" },
        { name: "TypeScript" },
        { name: "Storybook" },
      ]}
    />
  );
}
```

## Examples

### With fine lines

Each in a field of its own.

```tsx
<LogoWall
  variant="lines"
  columns={3}
  height={24}
  label="Works with"
  logos={[
    { name: "React" },
    { name: "Next.js" },
    { name: "Vite" },
    { name: "Astro" },
    { name: "Remix" },
    { name: "Tailwind" },
  ]}
/>
```

### Passing by

It stops on hover, and has a button to stop it.

```tsx
<LogoWall
  variant="moving"
  height={22}
  label="Works with"
  logos={[
    { name: "React" },
    { name: "Next.js" },
    { name: "Vite" },
    { name: "Astro" },
    { name: "Tailwind" },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `logos` | `readonly WallLogo[]` | `[]` | The logos. |
| `variant` | `"grid" \| "lines" \| "moving"` | `"grid"` | In a grid, in a grid with fine lines, or passing by in one row. |
| `columns` | `2 \| 3 \| 4 \| 5 \| 6` | `4` | The most that stand beside each other. |
| `height` | `number` | `28` | How high they are, in pixels. |
| `colors` | `boolean` | `false` | Keeps the colors of the pictures. |
| `label` | `string` | `"Used by"` | What they have in common, for screen readers. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
