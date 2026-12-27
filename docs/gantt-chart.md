# Gantt Chart

Tasks as bars on a time axis, by day, week or month.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/gantt-chart-dark.png"><img src="../.github/media/gantt-chart-light.png" alt="Gantt Chart" width="560"></picture>

- A day is wide enough for its number, its week or its month
- How much is done fills the bar
- A task without an end is one moment, drawn as a diamond
- A thin line stands at today
- The names stay while the days scroll
- The arrow keys go from task to task and from day to day
- The same facts as a table, for screen readers

## When to use it

- **Use it when:** A plan has tasks that overlap.
- **Use something else when:** The tasks follow one after another. Use Timeline.

## Usage

```tsx
import { GanttChart } from "kazi-ui";

export function Example() {
  return (
    <GanttChart
      label="Refit of the Aurora"
      tasks={[
        {
          id: "dock",
          title: "Into the dock",
          start: "2026-06-01",
          end: "2026-06-03",
          done: 100,
        },
        {
          id: "hull",
          title: "Clean the hull",
          start: "2026-06-03",
          end: "2026-06-08",
          done: 60,
        },
        {
          id: "engine",
          title: "New engine",
          start: "2026-06-05",
          end: "2026-06-15",
          done: 20,
        },
        { id: "paint", title: "Paint", start: "2026-06-10", end: "2026-06-16" },
        { id: "sail", title: "Back at sea", start: "2026-06-18" },
      ]}
    />
  );
}
```

## Examples

### A longer plan

Each day is narrow, and the months stand on top.

```tsx
<GanttChart
  scale="month"
  heading="Pier"
  tasks={[
    {
      id: "a",
      title: "West Bay",
      start: "2026-02-10",
      end: "2026-04-20",
      done: 100,
    },
    {
      id: "b",
      title: "North Pier",
      start: "2026-04-01",
      end: "2026-07-15",
      done: 45,
    },
    { id: "c", title: "Old Harbor", start: "2026-06-20", end: "2026-09-05" },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `tasks` | `readonly GanttTask[]` | `[]` | The tasks, each on a row of its own. |
| `scale` | `"day" \| "week" \| "month"` | `"day"` | How wide a day is: wide enough for its number, for its week, or for its month. |
| `from` | `string` |  | The first day it shows. Left out, it starts a little before the first task. |
| `to` | `string` |  | The last day it shows. |
| `label` | `string` | `"Schedule"` | What it is, for screen readers. |
| `heading` | `ReactNode` | `"Task"` | What stands over the names. |
| `selected` | `string \| null` |  | The one that is picked. |
| `onTaskPress` | `(task: GanttTask) => void` |  | Runs when a task is pressed. |
| `hideToday` | `boolean` | `false` | Leaves out the line at today. |
| `empty` | `ReactNode` | `"Nothing planned yet"` | What it says without tasks. |
| `locale` | `string` | `"en-US"` | The language of the dates. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `↑  ↓`: The task before, or after
- `←  →`: Move the view by a day
- `Page Up, Page Down`: Move it by a week
- `T`: To today
- `Enter`: Press the task

[Back to the docs](README.md)
