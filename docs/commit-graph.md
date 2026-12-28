# Commit Graph

Commits with the lines of their branches beside them.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/commit-graph-dark.png"><img src="../.github/media/commit-graph-light.png" alt="Commit Graph" width="560"></picture>

- Works out the lanes from the parents of each commit
- Merges are open circles, and branches curve in and out
- Names of branches and tags
- Goes through the commits with the arrow keys

## When to use it

- **Use it when:** People look for when something changed, and where it came from.
- **Use something else when:** It is for people who use the product. Use a Changelog Feed.

## Usage

```tsx
import { CommitGraph, type Commit } from "kazi-ui";

export function Example() {
  const commits: Commit[] = [
    {
      id: "9f31c07a",
      title: "Merge the new timetable",
      parents: ["41d0be92", "c7720e15"],
      author: "Mara",
      time: "2h",
      refs: ["main"],
    },
    {
      id: "c7720e15",
      title: "Show the last boat in bold",
      parents: ["0b6fa3d8"],
      author: "Ilse",
      time: "3h",
      refs: ["timetable"],
    },
    {
      id: "41d0be92",
      title: "Fix the price of a day ticket",
      parents: ["7ae5510c"],
      author: "Jonas",
      time: "5h",
    },
    {
      id: "0b6fa3d8",
      title: "Read times from the new feed",
      parents: ["7ae5510c"],
      author: "Ilse",
      time: "1d",
    },
    {
      id: "7ae5510c",
      title: "Move the piers to a file of their own",
      parents: ["2d98b641"],
      author: "Mara",
      time: "2d",
      refs: ["v2.4"],
    },
    { id: "2d98b641", title: "Update packages", author: "Jonas", time: "4d" },
  ];

  return (
    <CommitGraph commits={commits} />
  );
}
```

## Examples

### One branch

Without parents to merge, it is a plain line.

```tsx
<CommitGraph
  commits={[
    {
      id: "aa81f0c2",
      title: "Say when the boat is late",
      parents: ["b05c77d1"],
      time: "10m",
      refs: ["main"],
    },
    {
      id: "b05c77d1",
      title: "Shorter names for the piers",
      parents: ["c3e9120f"],
      time: "1h",
    },
    { id: "c3e9120f", title: "First version", time: "3h" },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `commits` | `readonly Commit[]` | `[]` | The commits, newest first. |
| `label` | `string` | `"Commits"` | What it is, for screen readers. |
| `selected` | `string \| null` |  | The one that is picked, when you keep it yourself. |
| `onSelect` | `(id: string) => void` |  | Runs with the one someone pressed. |
| `empty` | `ReactNode` | `"No commits yet"` | What it says without commits. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `↑ ↓`: To the commit above or below
- `Enter`: Pick it

[Back to the docs](README.md)
