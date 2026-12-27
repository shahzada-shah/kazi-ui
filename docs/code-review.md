# Code Review

A list of changed files with comments on single lines.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/code-review-dark.png"><img src="../.github/media/code-review-light.png" alt="Code Review" width="560"></picture>

- A list of the files, with a check for what was seen
- Comment on any line, with a pointer or the arrow keys
- Threads that can be settled, and opened again
- What did not change is folded away

## When to use it

- **Use it when:** Someone looks over the work of someone else, or of an agent.
- **Use something else when:** There is only one change to show. Use Code Diff.

## Usage

```tsx
"use client";

import { CodeReview } from "kazi-ui";

<CodeReview
  files={[
    {
      name: "src/tickets/price.ts",
      before:
        "export const price = 12;\n\nexport function total(seats: number) {\n  return seats * price;\n}",
      after:
        "export const price = 14;\nexport const child = 7;\n\nexport function total(seats: number, children = 0) {\n  return seats * price + children * child;\n}",
    },
    {
      name: "src/tickets/gate.ts",
      before: 'export const gate = "A";',
      after: 'export const gate = "B";',
    },
  ]}
  threads={[
    {
      id: "1",
      file: "src/tickets/price.ts",
      line: 2,
      comments: [
        {
          id: "a",
          author: "Sam Okafor",
          text: "Up to which age?",
          time: "9:40",
        },
      ],
    },
  ]}
  onComment={(text, at) => console.log(at.file, at.line, text)}
/>
```

## Examples

### Only to look at

Without comments.

```tsx
<CodeReview
  title="Last night"
  files={[
    {
      name: "timetable.txt",
      before: "6:10\n7:40\n9:00",
      after: "6:10\n7:30\n9:00",
    },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` |  | What stands over it. |
| `description` | `ReactNode` |  | A line under the title. |
| `variant` | `"card" \| "plain"` |  | A panel with a line around it, or without one for inside a Dialog. |
| `files` | `readonly ReviewFile[]` |  | What changed. |
| `viewed` | `readonly string[]` |  | The names of the files someone has seen, when you keep them yourself. |
| `defaultViewed` | `readonly string[]` |  | The names of the files someone has seen, at the start. |
| `onViewedChange` | `(names: readonly string[]) => void` |  | Runs with the names after every change. |
| `threads` | `readonly Thread[]` |  | What was said about lines. |
| `onComment` | `( text: string, at: { file: string; line: number; old: boolean; threadId?: string; replyTo?: string }, ) => void \| Promise<unknown>` |  | Runs with a new comment: on a line, or in a thread that is there. With a promise it waits. |
| `onResolvedChange` | `(threadId: string, resolved: boolean) => void` |  | Runs when a thread is settled, or opened again. |
| `me` | `string` |  | Whose words the new comments are. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

## Keyboard

- `↑ ↓`: From line to line, on the button of a line
- `Enter`: Write about that line
- `Esc`: Leave it

[Back to the docs](README.md)
