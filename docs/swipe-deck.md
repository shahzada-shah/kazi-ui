# Swipe Deck

A stack of cards to swipe left or right.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/swipe-deck-dark.png"><img src="../.github/media/swipe-deck-light.png" alt="Swipe Deck" width="560"></picture>

- Swipe right to keep and left to skip
- Two buttons and the arrow keys do the same
- Says what was decided, and what comes next
- Anything on a card

## When to use it

- **Use it when:** People go through a few things and decide on each at once.
- **Use something else when:** They compare them. Use Choice Tiles or Table.

## Usage

```tsx
import { SwipeDeck } from "kazi-ui";

export function Example() {
  return (
    <SwipeDeck
      label="Trips for you"
      cards={[
        {
          id: "1",
          label: "Lighthouse at dusk",
          content: (
            <img
              src="/photos/dusk.jpg"
              alt="A boat at dusk"
              draggable={false}
              className="size-full object-cover"
            />
          ),
        },
        {
          id: "2",
          label: "The north pier",
          content: (
            <img
              src="/photos/pier.jpg"
              alt="A pier"
              draggable={false}
              className="size-full object-cover"
            />
          ),
        },
        {
          id: "3",
          label: "Ferry to the island",
          content: (
            <img
              src="/photos/ferry.jpg"
              alt="A ferry"
              draggable={false}
              className="size-full object-cover"
            />
          ),
        },
      ]}
    />
  );
}
```

## Examples

### Only words

The buttons say what you want.

```tsx
<SwipeDeck
  label="Questions"
  ratio="3 / 2"
  skipLabel="No"
  acceptLabel="Yes"
  cards={[
    { id: "a", label: "Do you take the boat every day?" },
    { id: "b", label: "Would you pay with your phone?" },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `cards` | `readonly SwipeCard[]` | `[]` | The cards, the first on top. |
| `onAnswer` | `(card: SwipeCard, answer: SwipeAnswer) => void` |  | Runs with each card and what was decided. |
| `label` | `string` | `"Cards"` | What it is, for screen readers. |
| `acceptLabel` | `string` | `"Keep"` | What the two buttons say. |
| `skipLabel` | `string` | `"Skip"` | What the button that goes left says. |
| `empty` | `ReactNode` | `"That was the last one."` | Shown once every card is gone. |
| `ratio` | `string` | `"4 / 5"` | The shape of a card, such as `4 / 5`. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Right`: Keeps the card
- `Left`: Skips it

[Back to the docs](README.md)
