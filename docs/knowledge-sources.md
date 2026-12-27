# Knowledge Sources

The files and websites an assistant can use, with their sync status.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/knowledge-sources-dark.png"><img src="../.github/media/knowledge-sources-light.png" alt="Knowledge Sources" width="560"></picture>

- Says in words how far each one is
- Says why one could not be read
- Add a file, or the address of a page
- Asks before one is taken away

## When to use it

- **Use it when:** People choose what an assistant knows.
- **Use something else when:** They only send a file. Use File Input.

## Usage

```tsx
"use client";

import { KnowledgeSources } from "kazi-ui";

export function Example() {
  return (
    <KnowledgeSources
      sources={[
        {
          id: "1",
          name: "timetable.pdf",
          detail: "24 pages",
          date: "2026-12-20T12:00:00Z",
        },
        { id: "2", name: "example.com/harbor", kind: "site", state: "reading" },
        {
          id: "3",
          name: "old-prices.docx",
          state: "failed",
          detail: "It is locked with a password",
        },
      ]}
      onAdd={(source) => console.log(source)}
      onRemove={(id) => console.log(id)}
    />
  );
}
```

## Examples

### Only to look at

Nothing can be added.

```tsx
<KnowledgeSources
  title="It knows this"
  sources={[
    { id: "1", name: "House rules", kind: "note" },
    { id: "2", name: "map.pdf", detail: "2 pages" },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"Sources"` | What stands over it. |
| `description` | `ReactNode` |  | A line under the title. |
| `variant` | `"card" \| "plain"` |  | A panel with a line around it, or without one for inside a Dialog. |
| `sources` | `readonly KnowledgeSource[]` | `[]` | What the answers come from. |
| `onAdd` | `(source: File \| string) => void \| Promise<unknown>` |  | Runs with a file, or with the address of a page. With a promise it waits. Without it, nothing can be added. |
| `onRemove` | `(id: string) => void \| Promise<unknown>` |  | Runs when one is taken away. |
| `accept` | `string` |  | Which files people can pick, such as `.pdf,.md`. |
| `empty` | `ReactNode` | `"No sources yet"` | What it says when there are none. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

[Back to the docs](README.md)
