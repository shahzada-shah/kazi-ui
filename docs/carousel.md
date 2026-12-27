# Carousel

Slides to step through, with a line for each.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/carousel-dark.png"><img src="../.github/media/carousel-light.png" alt="Carousel" width="560"></picture>

- Any slides: pictures, cards, quotes
- Buttons on both sides, and a line for each slide
- Arrow keys, and slides that are out of sight cannot be reached
- Never moves by itself

## When to use it

- **Use it when:** A few pictures or steps belong together and there is room for one.
- **Use something else when:** People need to see all of them. Most never go past the first slide. Use Gallery or a few Cards.

## Usage

```tsx
"use client";

import { Carousel, Figure } from "kazi-ui";

export function Example() {
  return (
    <Carousel label="The harbor" onValueChange={(slide) => console.log(slide)}>
      <Figure
        src="/photos/pier.jpg"
        alt="The pier in the morning"
        ratio="16 / 9"
      />
      <Figure src="/photos/ferry.jpg" alt="A ferry far out" ratio="16 / 9" />
      <Figure src="/photos/dusk.jpg" alt="The bay at dusk" ratio="16 / 9" />
    </Carousel>
  );
}
```

## Examples

### Other things

A count takes less room when there are many.

```tsx
<Carousel label="Before you travel" shows="count" loop>
  <Card variant="tile" size="large" title="Bring a bike">
    It travels free, at the back of the boat.
  </Card>
  <Card variant="tile" size="large" title="Come ten minutes early">
    The gate closes two minutes before.
  </Card>
</Carousel>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `children` | `ReactNode` |  | The slides, one element each. |
| `label` | `string` | `"Slides"` | What the slides are, for screen readers. |
| `value` | `number` |  | The slide that shows, from 0, when you keep that yourself. |
| `defaultValue` | `number` | `0` | The slide at the start. |
| `onValueChange` | `(slide: number) => void` |  | Runs with the slide someone goes to. |
| `loop` | `boolean` | `false` | Goes from the last one to the first. |
| `shows` | `"lines" \| "count" \| "none"` | `"lines"` | What shows how many there are: a line for each, a count, or nothing. |
| `labels` | `{ previous?: string; next?: string; slide?: (slide: number, of: number) => string }` |  | The words screen readers hear. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

## Keyboard

- `← →`: Go to the slide before or after
- `Tab`: Go to the buttons

[Back to the docs](README.md)
