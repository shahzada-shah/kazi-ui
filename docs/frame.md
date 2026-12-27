# Frame

A border and a header around a table, a list or a card.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/frame-dark.png"><img src="../.github/media/frame-light.png" alt="Frame" width="560"></picture>

- A name, a count and a button on the frame above
- A line or a Pagination on the frame below
- What is in it gets corners that run along with the frame
- Several things in one frame, with the same gap between
- Three widths of the frame

## When to use it

- **Use it when:** A table or a list needs a name, and something to press beside it.
- **Use something else when:** It is text with a title. Use Card.

## Usage

```tsx
import { Button, Frame, ListGroup } from "kazi-ui";

export function Example() {
  return (
    <Frame
      title="Ferries"
      detail="3"
      aside={
        <Button size="small" variant="soft">
          Add
        </Button>
      }
      footer="Changed 2 minutes ago"
    >
      <ListGroup
        items={[
          { label: "Aurora", detail: "West Bay" },
          { label: "Cormorant", detail: "North Pier" },
          { label: "Heron", detail: "At sea" },
        ]}
      />
    </Frame>
  );
}
```

## Examples

### Around a table

The lines of the table meet the frame.

```tsx
<Frame size="small" title="Today" aside={<Badge size="small">On time</Badge>}>
  <Table
    hideCaption
    caption="Crossings today"
    columns={[
      { key: "to", name: "To" },
      { key: "at", name: "Leaves" },
      { key: "seats", name: "Seats", align: "end" },
    ]}
    rows={[
      { id: "1", to: "North Pier", at: "9:30", seats: 42 },
      { id: "2", to: "Old Harbor", at: "10:15", seats: 8 },
    ]}
  />
</Frame>
```

### More than one thing

Each on its own surface.

```tsx
<Frame size="large" title="This month">
  <Card
    size="small"
    title="Crossings"
    description="412, and 9 more than in May"
  />
  <Card size="small" title="Repairs" description="3, and all of them done" />
</Frame>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` |  | What is in it, on the frame above. |
| `detail` | `ReactNode` |  | Quiet words after the title, such as a count. |
| `aside` | `ReactNode` |  | Across from the title, such as a Button. |
| `header` | `ReactNode` |  | A bar of your own in place of the title. |
| `footer` | `ReactNode` |  | On the frame below, such as a Pagination or a line about when. |
| `children` | `ReactNode` |  | What it frames: a Table, a List Group, a Card, or several with a gap between. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How wide the frame is around what is in it. |
| `level` | `2 \| 3 \| 4 \| 5 \| 6` | `3` | The level of the title as a heading, so it fits in the outline of the page. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
