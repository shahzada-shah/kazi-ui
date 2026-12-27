# Memory Panel

What an assistant remembers. Each entry can be edited, switched off or deleted.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/memory-panel-dark.png"><img src="../.github/media/memory-panel-light.png" alt="Memory Panel" width="560"></picture>

- In groups, with a search
- Switch one off without losing it
- Change the words in place
- Asks once more before it forgets

## When to use it

- **Use it when:** An assistant keeps things about someone. They should always be able to see and to change them.
- **Use something else when:** They are settings with a fixed name. Use a Form.

## Usage

```tsx
"use client";

import { MemoryPanel } from "kazi-ui";

export function Example() {
  return (
    <MemoryPanel
      defaultItems={[
        {
          id: "1",
          category: "About you",
          text: "Works at the north pier, from Tuesday to Saturday.",
        },
        { id: "2", category: "About you", text: "Gets seasick on small boats." },
        {
          id: "3",
          category: "How to answer",
          text: "Use short sentences, and no tables.",
        },
        {
          id: "4",
          category: "How to answer",
          text: "Write times as 14:30.",
          off: true,
        },
      ]}
      onItemsChange={(items) => console.log(items.length)}
    />
  );
}
```

## Examples

### Only to see

For someone who cannot change it.

```tsx
<MemoryPanel
  readOnly
  hideSearch
  title="What the team knows"
  defaultItems={[{ id: "1", text: "The lighthouse is closed in May." }]}
/>
```

### Nothing yet

It says so.

```tsx
<MemoryPanel empty="Nothing yet. Ask it to remember something." />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"Memory"` | What stands over it. |
| `items` | `readonly Item[]` |  | What is remembered, when you keep it yourself. |
| `defaultItems` | `readonly Item[]` | `[]` | What is remembered at the start. |
| `onItemsChange` | `(items: readonly Item[]) => void` |  | Runs with all of it after every change. |
| `hideSearch` | `boolean` | `false` | Leaves out the search. |
| `readOnly` | `boolean` | `false` | Only to look at. |
| `empty` | `ReactNode` | `"Nothing is remembered yet"` | What it says when there is nothing. |
| `variant` | `"card" \| "plain"` | `"card"` | A panel with a line around it, or without one for inside a Dialog. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

## Keyboard

- `⌘ Enter`: Save a change
- `Esc`: Leave it as it was

[Back to the docs](README.md)
