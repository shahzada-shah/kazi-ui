# Feedback Board

Feature requests that people can vote on.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/feedback-board-dark.png"><img src="../.github/media/feedback-board-light.png" alt="Feedback Board" width="560"></picture>

- The most wanted first, or the newest
- One vote for each person, which they can take back
- How each one stands, in your words
- A form to ask for more, which keeps the words when sending fails

## When to use it

- **Use it when:** Many people want different things, and you choose what is next.
- **Use something else when:** You ask one question with a few answers. Use Poll.

## Usage

```tsx
"use client";

import { FeedbackBoard } from "kazi-ui";

export function Example() {
  return (
    <FeedbackBoard
      requests={[
        {
          id: "1",
          title: "Tickets on my watch",
          text: "So the phone can stay in the bag.",
          votes: 128,
          status: "Planned",
          date: "2026-10-04",
        },
        {
          id: "2",
          title: "A night boat on Fridays",
          votes: 94,
          date: "2026-12-11",
        },
        {
          id: "3",
          title: "Show how full a boat is",
          votes: 71,
          status: "Done",
          date: "2026-08-19",
        },
      ]}
      defaultVoted={["2"]}
      onVotedChange={(ids) => console.log(ids)}
      onSubmit={(request) => console.log(request.title)}
    />
  );
}
```

## Examples

### Only to vote

Without the form.

```tsx
<FeedbackBoard
  title="What comes next?"
  requests={[
    { id: "1", title: "A quiet room", votes: 12 },
    { id: "2", title: "More seats outside", votes: 9 },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` |  | What stands over it. |
| `description` | `ReactNode` |  | A line under the title. |
| `variant` | `"card" \| "plain"` | `"soft"` | A panel with a line around it, or without one for inside a Dialog. |
| `requests` | `readonly Item[]` |  | What people asked for. |
| `voted` | `readonly string[]` |  | The ids someone voted for, when you keep them yourself. |
| `defaultVoted` | `readonly string[]` |  | The ids someone voted for, at the start. |
| `onVotedChange` | `(ids: readonly string[]) => void` |  | Runs with the ids after every vote. |
| `onSubmit` | `(request: { title: string; text: string }) => void \| Promise<unknown>` |  | Runs with something new. With a promise it waits, and keeps the words when that fails. Without it, nobody can ask. |
| `defaultSort` | `"top" \| "new"` |  | What comes first at the start. |
| `empty` | `ReactNode` |  | What it says when there is nothing. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

[Back to the docs](README.md)
