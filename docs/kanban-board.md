# Kanban Board

Cards in columns. A menu on each card moves it.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/kanban-board-dark.png"><img src="../.github/media/kanban-board-light.png" alt="Kanban Board" width="560"></picture>

- Each card has a menu that moves it
- Arrow keys go from card to card
- Says where a card went
- Scrolls sideways when there is not enough room

## When to use it

- **Use it when:** Work goes through steps, and people move it on.
- **Use something else when:** Things only have an order. Use Sortable List.

## Usage

```tsx
import { Badge, KanbanBoard } from "kazi-ui";

export function Example() {
  return (
    <KanbanBoard
      label="Harbor work"
      defaultValue={[
        {
          id: "todo",
          title: "To do",
          cards: [
            {
              id: "1",
              title: "Paint the north pier",
              detail: "Two coats, on a dry day.",
            },
            {
              id: "2",
              title: "Order new life vests",
              footer: <Badge size="small">Safety</Badge>,
            },
          ],
        },
        {
          id: "doing",
          title: "Under way",
          cards: [
            {
              id: "3",
              title: "Repair the ticket machine",
              detail: "The part comes on Tuesday.",
            },
          ],
        },
        { id: "done", title: "Done", cards: [] },
      ]}
    />
  );
}
```

## Examples

### In your own words

The menu and the empty column say what you want.

```tsx
<KanbanBoard
  label="Cargo"
  empty="Nothing on board"
  labels={{ menu: "Load", move: "Put on", up: "Earlier", down: "Later" }}
  defaultValue={[
    {
      id: "quay",
      title: "Quay",
      cards: [
        { id: "a", title: "Twelve bikes" },
        { id: "b", title: "Mail for the island" },
      ],
    },
    { id: "boat", title: "Boat", cards: [] },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `readonly KanbanColumn[]` |  | The columns with their cards, when you keep them yourself. |
| `defaultValue` | `readonly KanbanColumn[]` | `[]` | The columns at the start. |
| `onValueChange` | `(columns: readonly KanbanColumn[]) => void` |  | Runs with all columns after a card moved. |
| `onCardPress` | `(card: KanbanCard, column: KanbanColumn) => void` |  | Runs when someone presses a card. |
| `label` | `string` | `"Board"` | What it shows, for screen readers. |
| `empty` | `ReactNode` | `"No cards"` | Shown in a column without cards. |
| `labels` | `{ menu?: string; move?: string; up?: string; down?: string }` |  | What the menu of a card says. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Arrow keys`: Go to the card above, below or beside
- `Tab`: Goes to the menu of the card
- `Enter, Space`: Presses the card, or opens its menu

[Back to the docs](README.md)
