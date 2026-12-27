# Card

A box for one thing, with room for a title, an image and actions.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/card-dark.png"><img src="../.github/media/card-light.png" alt="Card" width="560"></picture>

- A title, a few words, a picture and whatever else you put in
- Buttons under it, on a frame around the panel
- The whole card as one link, with buttons in it that still work
- A surface with a line, or a quiet tile
- Grows in one calm move when more comes into it

## When to use it

- **Use it when:** Several things of the same kind stand beside each other: projects, articles, plans.
- **Use something else when:** It is only to put a box around part of a page. Space does that. For rows, use List Group.

## Usage

```tsx
import { Badge, Button, Card } from "kazi-ui";

export function Example() {
  return (
    <Card
      title="Harbor"
      description="Bookings for a small ferry line."
      footer={
        <>
          <Badge tone="success" dot>
            Live
          </Badge>
          <Button size="small" className="ms-auto">
            Open
          </Button>
        </>
      }
    />
  );
}
```

## Examples

### One link

Press anywhere on it. The title is what a screen reader hears.

```tsx
<Card
  href="#winter"
  title="Winter release"
  description="What is in it, and what is still open."
  aside={<Text variant="mono">4.2</Text>}
/>
```

### A tile

For a card that already lies on a surface.

```tsx
<Card variant="tile" size="small" title="Storage">
  <Progress aria-label="Storage" value={0.64} />
</Card>
```

### It grows

With smooth, it follows what is in it in one move. Popover, Dialog and Accordion have it too.

```tsx
<Card
  smooth
  title="Night boats"
  footer={
    <Button size="small" variant="quiet" onClick={() => setMore(!more)}>
      {more ? "Less" : "More"}
    </Button>
  }
>
  <Paragraph>They leave every hour until 03:00.</Paragraph>
  {more && (
    <Paragraph className="mt-2">
      From the north pier and from the market. Bikes are fine, and dogs ride
      for free.
    </Paragraph>
  )}
</Card>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` |  | What it is about. |
| `description` | `ReactNode` |  | A quieter line under the title. |
| `aside` | `ReactNode` |  | A few quiet words or a small button across from the title. |
| `image` | `ReactNode` |  | A picture at the top: its address, or an element of your own. |
| `imageAlt` | `string` | `""` | What the picture shows, for screen readers. |
| `children` | `ReactNode` |  | What is in it. |
| `footer` | `ReactNode` |  | Under the panel, on the frame around it: buttons, or a line about when. |
| `href` | `string` |  | Makes the whole card a link. Buttons in it still work on their own. |
| `variant` | `"surface" \| "tile"` | `"surface"` | Surface has a line around it. Tile is a quiet fill, for a card on a surface. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | The room inside. |
| `smooth` | `boolean` | `false` | Grows and shrinks in one calm move when what is in it changes. |
| `level` | `2 \| 3 \| 4 \| 5 \| 6` | `3` | The level of the title as a heading, so it fits in the outline of the page. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
