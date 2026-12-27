# Bento Grid

A grid of tiles in different sizes.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/bento-grid-dark.png"><img src="../.github/media/bento-grid-light.png" alt="Bento Grid" width="560"></picture>

- A tile takes one column or more, and one row or more
- Smaller tiles fill the holes
- Two columns where there is less room, and one on a phone
- It looks at its own width, so it also fits beside a sidebar
- Words on top or below, and pictures up to the edge
- A tile can be a link

## When to use it

- **Use it when:** A few things of different weight are shown at once, such as on a start page.
- **Use something else when:** They are all alike. Use Card in a plain grid.

## Usage

```tsx
import { BentoGrid, BentoTile, Sparkline } from "kazi-ui";

export function Example() {
  return (
    <BentoGrid columns={3} rowHeight="9rem">
      <BentoTile
        columns={2}
        rows={2}
        flush
        title="Every ferry, on one map"
        description="See who is late before they call."
      >
        <img src="/photos/ferry.jpg" alt="A ferry at sea" />
      </BentoTile>
      <BentoTile title="On time" description="In the last 30 days">
        <Sparkline values={[88, 90, 87, 92, 94, 93, 96]} label="On time" />
      </BentoTile>
      <BentoTile
        variant="tile"
        title="3 harbors"
        description="West Bay, North Pier, Old Harbor"
      />
    </BentoGrid>
  );
}
```

## Examples

### Links

The whole tile can be pressed.

```tsx
<BentoGrid columns={2} rowHeight="8rem" gap={8}>
  <BentoTile
    href="#times"
    title="Times"
    description="When the next one leaves"
  />
  <BentoTile href="#fares" title="Fares" description="What it costs" />
  <BentoTile
    href="#news"
    columns="all"
    variant="tile"
    words="top"
    title="News"
    description="The old pier opens again in May."
  />
</BentoGrid>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `columns` | `2 \| 3 \| 4 \| 6` | `3` | How many columns it has when there is room. With less, tiles go wider, and then under each other. |
| `rowHeight` | `string` | `"11rem"` | How high one row is at least, such as `12rem`. |
| `gap` | `6 \| 8 \| 12 \| 16` | `12` | The room between tiles, in pixels. |
| `children` | `ReactNode` |  | The tiles. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

### BentoTile

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `columns` | `1 \| 2 \| 3 \| 4 \| "all"` | `1` | How many columns it takes. |
| `rows` | `1 \| 2 \| 3` | `1` | How many rows it takes. |
| `title` | `ReactNode` |  | What it is about. |
| `description` | `ReactNode` |  | A quieter line with the title. |
| `children` | `ReactNode` |  | What it shows. It fills the room that the words leave. |
| `words` | `"top" \| "bottom"` | `"bottom"` | Where the words stand. |
| `flush` | `boolean` | `false` | Lets what it shows go up to the edges. |
| `href` | `string` |  | Makes the whole tile a link. |
| `variant` | `"surface" \| "tile"` | `"surface"` | Surface has a line around it. Tile is a quiet fill, to let one rest among others. |
| `level` | `2 \| 3 \| 4 \| 5 \| 6` | `3` | The level of the title as a heading, so it fits in the outline of the page. |

It also takes these, as above: `accent`, `theme`, `motion`, `corners`.

Also takes everything a `<div>` does.

[Back to the docs](README.md)
