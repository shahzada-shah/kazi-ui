# Job Queue

Background jobs, with what is running, waiting and done.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/job-queue-dark.png"><img src="../.github/media/job-queue-light.png" alt="Job Queue" width="560"></picture>

- What runs stands first, then what waits, then what is over
- How far each one is
- Cancel one, or start one again that failed
- Why it failed, in the row
- Rows glide to their new place

## When to use it

- **Use it when:** Exports, pictures or other work goes on while people do something else.
- **Use something else when:** They are steps of one thing. Use Agent Task List.

## Usage

```tsx
"use client";

import { JobQueue } from "kazi-ui";

export function Example() {
  return (
    <JobQueue
      title="Exports"
      onCancel={() => {}}
      onRetry={() => {}}
      jobs={[
        {
          id: "1",
          name: "Crossings, June",
          detail: "Table, 14 MB",
          state: "running",
          progress: 0.62,
        },
        {
          id: "2",
          name: "Harbor film",
          detail: "Video, 4 minutes",
          state: "queued",
        },
        {
          id: "3",
          name: "Bills, May",
          state: "failed",
          error: "The folder is full.",
        },
        {
          id: "4",
          name: "Crew list",
          detail: "PDF, 2 pages",
          state: "completed",
        },
      ]}
    />
  );
}
```

## Examples

### Nothing to do

It says so.

```tsx
<JobQueue />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"Jobs"` | What stands over it. |
| `description` | `ReactNode` |  | A line under the title. |
| `variant` | `"card" \| "plain"` |  | A panel with a line around it, or without one for inside a Dialog. |
| `jobs` | `readonly QueuedJob[]` | `[]` | The jobs. What runs stands first, then what waits, then what is over. |
| `onCancel` | `(id: string) => void` |  | Takes one out of the queue, or stops it. |
| `onRetry` | `(id: string) => void` |  | Starts one again that failed. |
| `empty` | `ReactNode` | `"Nothing to do right now"` | What it says without jobs. |
| `labels` | `Partial<typeof words>` |  | The words on the small parts. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

## Keyboard

- `Tab`: To the next button

[Back to the docs](README.md)
