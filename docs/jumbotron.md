# Jumbotron

A large opening section with a title, a text and buttons.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/jumbotron-dark.png"><img src="../.github/media/jumbotron-light.png" alt="Jumbotron" width="560"></picture>

- A title, a line or two, and what to do next
- Room for a few words above and a picture below
- In the middle or at the start
- Grows with the screen

## When to use it

- **Use it when:** A page needs one clear start: what it is, and what to do.
- **Use something else when:** People come here every day to work. Give them the work, not a welcome.

## Usage

```tsx
import { Badge, Button, Jumbotron } from "kazi-ui";

export function Example() {
  return (
    <Jumbotron
      level={2}
      note={<Badge variant="outline">New: night ferries</Badge>}
      title="Across the bay in twenty minutes"
      lead="Buy a ticket on your phone and walk on. No printing, no waiting."
      actions={
        <>
          <Button>Get a ticket</Button>
          <Button variant="quiet">See the times</Button>
        </>
      }
    />
  );
}
```

## Examples

### On a tile

At the start, for the top of a section.

```tsx
<Jumbotron
  level={2}
  size="small"
  align="start"
  variant="tile"
  title="Travel with a group"
  lead="Ten people or more pay less."
  actions={<Button size="small">Ask for a price</Button>}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` |  | What the page is about, in one short line. |
| `note` | `ReactNode` |  | A few words over the title, such as a Badge. |
| `lead` | `ReactNode` |  | One or two sentences under it. |
| `actions` | `ReactNode` |  | One or two buttons. |
| `children` | `ReactNode` |  | Anything under all of it, such as a picture. |
| `align` | `"start" \| "center"` | `"center"` | Where the words stand. |
| `variant` | `"plain" \| "tile"` | `"plain"` | Nothing behind it, or a quiet tile. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How much room it takes. |
| `level` | `1 \| 2` | `1` | The level of the title as a heading. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

[Back to the docs](README.md)
