# Checkpoints

Saved versions that can be restored.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/checkpoints-dark.png"><img src="../.github/media/checkpoints-light.png" alt="Checkpoints" width="560"></picture>

- What was done until then, and when
- Shows where it is now
- Asks before it goes back

## When to use it

- **Use it when:** An agent or a person changes many things, and may want to undo a lot at once.
- **Use something else when:** You tell what happened. Use Timeline.

## Usage

```tsx
"use client";

import { Checkpoints } from "kazi-ui";

export function Example() {
  return (
    <Checkpoints
      points={[
        {
          id: "3",
          label: "Prices for children",
          date: "2026-12-26T09:42:00Z",
          detail: "3 files changed",
        },
        {
          id: "2",
          label: "A new gate",
          date: "2026-12-26T09:18:00Z",
          detail: "1 file changed",
        },
        {
          id: "1",
          label: "Before the assistant began",
          date: "2026-12-26T09:02:00Z",
        },
      ]}
      onRestore={(id) => console.log(id)}
    />
  );
}
```

## Examples

### Only to look at

Nobody can go back.

```tsx
<Checkpoints
  title="Today"
  points={[
    { id: "b", label: "Timetable for spring" },
    { id: "a", label: "Timetable for winter" },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"Checkpoints"` | What stands over it. |
| `description` | `ReactNode` |  | A line under the title. |
| `variant` | `"card" \| "plain"` |  | A panel with a line around it, or without one for inside a Dialog. |
| `points` | `readonly Point[]` | `[]` | What was kept, the last one first. |
| `current` | `string` |  | The id of where it is now. Left out, it is the first. |
| `onRestore` | `(id: string) => void \| Promise<unknown>` |  | Goes back to one. With a promise it waits. |
| `warning` | `ReactNode` | `"What came after it is no longer in use."` | What going back does, for the question before it. |
| `action` | `ReactNode` |  | Something to do, such as a Button that keeps one more. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

[Back to the docs](README.md)
