# Approvals Inbox

A list of requests waiting for a yes or no.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/approvals-inbox-dark.png"><img src="../.github/media/approvals-inbox-light.png" alt="Approvals Inbox" width="560"></picture>

- The list beside the one that is open, or above it on a phone
- Who asks, since when, and exactly what would run
- Allow or deny, and the next one opens
- Waits while your app takes the answer, and says when that failed
- The arrow keys go through the list

## When to use it

- **Use it when:** Several agents or people ask for a yes.
- **Use something else when:** There is one question in a chat. Use Approval Card.

## Usage

```tsx
"use client";

import { ApprovalsInbox } from "kazi-ui";

export function Example() {
  return (
    <ApprovalsInbox
      onAnswer={() => {}}
      requests={[
        {
          id: "1",
          title: "Send 240 mails",
          from: "Clerk",
          date: "2026-06-12T09:42:00",
          detail: "The new timetable, to everyone with a season ticket.",
        },
        {
          id: "2",
          title: "Delete old exports",
          from: "Scout",
          date: "2026-06-12T09:10:00",
          detail: "18 files from last year.",
          command: "rm exports/2025-*.csv",
        },
        {
          id: "3",
          title: "Pay the bill for paint",
          from: "Clerk",
          date: "2026-06-11T16:30:00",
          detail: "$ 480 to Bay Colors.",
        },
      ]}
    />
  );
}
```

## Examples

### Nothing waits

Your own words.

```tsx
<ApprovalsInbox requests={[]} empty="All done for today" />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"Is this okay?"` | What stands over it. |
| `description` | `ReactNode` |  | A line under the title. |
| `variant` | `"card" \| "plain"` |  | A panel with a line around it, or without one for inside a Dialog. |
| `requests` | `readonly Request[]` |  | What waits for an answer, with the oldest first. Take one out once it is answered. |
| `value` | `string` |  | The one that is open, when you keep it yourself. |
| `defaultValue` | `string` | `null` | The one that is open at the start. Left out, it is the first. |
| `onValueChange` | `(id: string) => void` |  | Runs when another one is opened. |
| `onAnswer` | `(ids: readonly string[], answer: ApprovalAnswer) => void \| Promise<unknown>` |  | Runs with the answer. With a promise it waits, and says when that failed. |
| `empty` | `ReactNode` |  | What it says when nothing waits. |
| `labels` | `Partial<typeof words>` |  | What the buttons say. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

## Keyboard

- `↑  ↓`: Go through the list
- `Tab`: To what is open, and its buttons

[Back to the docs](README.md)
