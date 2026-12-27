# Scheduler

A calendar of events for a week or a day.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/scheduler-dark.png"><img src="../.github/media/scheduler-light.png" alt="Scheduler" width="560"></picture>

- A week, the working days, or one day
- Events at the same time stand beside each other
- Every event is a button that says its day and time
- The arrow keys go through a day and to the next one
- Times and the first day of the week follow the locale

## When to use it

- **Use it when:** People look at a week to see what is on, and what is free.
- **Use something else when:** They pick a date. Use Calendar.

## Usage

```tsx
import { Scheduler } from "kazi-ui";

export function Example() {
  return (
    <Scheduler
      defaultDate="2026-06-24"
      hours={[8, 16]}
      workdays
      events={[
        {
          id: "1",
          title: "Bay line",
          detail: "Pier 2",
          start: "2026-06-22T09:00",
          end: "2026-06-22T11:00",
        },
        {
          id: "2",
          title: "Crew meeting",
          start: "2026-06-23T10:00",
          end: "2026-06-23T11:00",
          look: "solid",
        },
        {
          id: "3",
          title: "Coast line",
          detail: "Pier 4",
          start: "2026-06-24T10:15",
          end: "2026-06-24T12:30",
        },
        {
          id: "4",
          title: "Noor is out",
          start: "2026-06-24T11:00",
          end: "2026-06-24T13:00",
          look: "outline",
        },
        {
          id: "5",
          title: "Safety check",
          start: "2026-06-26T13:00",
          end: "2026-06-26T13:30",
        },
      ]}
    />
  );
}
```

## Examples

### One day

Set the day and the hours that matter.

```tsx
<Scheduler
  view="day"
  defaultDate="2026-06-24"
  hours={[9, 14]}
  events={[
    {
      id: "1",
      title: "Coast line",
      detail: "Pier 4",
      start: "2026-06-24T09:20",
      end: "2026-06-24T10:45",
      look: "solid",
    },
    {
      id: "2",
      title: "Load the bikes",
      start: "2026-06-24T11:00",
      end: "2026-06-24T11:30",
    },
  ]}
  className="max-w-md"
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `events` | `readonly SchedulerEvent[]` | `[]` | What happens, with a start and an end. |
| `view` | `"week" \| "day"` | `"week"` | A whole week, or one day. |
| `date` | `string` |  | A day in the week that shows, as `"2026-06-24"`, when you keep it yourself. |
| `defaultDate` | `string` |  | The day it starts on. Left out, it is today. |
| `onDateChange` | `(date: string) => void` |  | Called with a day in the week or the day it goes to. |
| `onEventPress` | `(event: SchedulerEvent) => void` |  | Runs when someone presses an event. |
| `hours` | `readonly [number, number]` | `[8, 19]` | The first and the last hour that show. |
| `workdays` | `boolean` | `false` | Leaves out Saturday and Sunday. |
| `locale` | `string` | `"en-US"` | Decides the words, the first day of the week, and how times are written. |
| `label` | `string` | `"Schedule"` | What it is, for screen readers. |
| `labels` | `{ today?: string; before?: string; after?: string }` |  | What the buttons say. |
| `empty` | `ReactNode` | `"Nothing on these days"` | Shown while nothing is on. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

## Keyboard

- `Up, Down`: Goes through the events of a day
- `Left, Right`: Goes to the closest one on another day
- `Home, End`: Goes to the first or the last

[Back to the docs](README.md)
