# Scheduled Runs

Recurring jobs with their next run and the last result.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/scheduled-runs-dark.png"><img src="../.github/media/scheduled-runs-light.png" alt="Scheduled Runs" width="560"></picture>

- Says the time the way people do
- Change it, start it now, pause it or delete it
- What was paused says so
- Asks before it deletes

## When to use it

- **Use it when:** Something happens every day or every week without anyone.
- **Use something else when:** People plan their own days. Use Scheduler.

## Usage

```tsx
"use client";

import { ScheduledRuns } from "kazi-ui";

export function Example() {
  return (
    <ScheduledRuns
      runs={[
        {
          id: "1",
          name: "Send the day in numbers",
          schedule: { every: "weekday", at: "08:30" },
          next: "2026-12-28T08:30:00Z",
        },
        {
          id: "2",
          name: "Look for late boats",
          schedule: { every: "hour" },
          next: "2026-12-27T12:00:00Z",
        },
        {
          id: "3",
          name: "Clear old drafts",
          schedule: { every: "month", on: 1, at: "03:00" },
          paused: true,
        },
      ]}
      onRunNow={(id) => console.log(id)}
      onScheduleChange={(id, schedule) => console.log(id, schedule)}
      onPausedChange={(id, paused) => console.log(id, paused)}
      onDelete={(id) => console.log(id)}
    />
  );
}
```

## Examples

### Only to look at

Without anything to do.

```tsx
<ScheduledRuns
  title="At night"
  runs={[
    { id: "1", name: "Keep a copy", schedule: { every: "day", at: "02:15" } },
    {
      id: "2",
      name: "Write to the crew",
      schedule: { every: "week", on: 5, at: "16:00" },
    },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"Scheduled runs"` | What stands over it. |
| `description` | `ReactNode` |  | A line under the title. |
| `variant` | `"card" \| "plain"` |  | A panel with a line around it, or without one for inside a Dialog. |
| `runs` | `readonly Run[]` | `[]` | What runs by itself. |
| `onScheduleChange` | `(id: string, schedule: RunSchedule) => void \| Promise<unknown>` |  | Runs with another time. With a promise it waits. Without it, times cannot change. |
| `onRunNow` | `(id: string) => void \| Promise<unknown>` |  | Starts one right away. |
| `onPausedChange` | `(id: string, paused: boolean) => void \| Promise<unknown>` |  | Stops one for a while, or lets it go on. |
| `onDelete` | `(id: string) => void \| Promise<unknown>` |  | Takes one away. |
| `action` | `ReactNode` |  | Something to do, such as a Button that adds one. |
| `empty` | `ReactNode` | `"Nothing runs by itself yet"` | What it says when there are none. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

[Back to the docs](README.md)
