# Alarm List

Alarms by priority, each to be acknowledged by someone.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/alarm-list-dark.png"><img src="../.github/media/alarm-list-light.png" alt="Alarm List" width="560"></picture>

- Four priorities, each with a shape of its own as well as a color
- Filled until someone has seen it, and an outline after that
- New ones on top, the most urgent first
- One that is over stays until someone has seen it
- Acknowledge one, or all at once

## When to use it

- **Use it when:** People have to know what is wrong, and that someone saw it.
- **Use something else when:** It is news and nobody has to act. Use a Notification Center.

## Usage

```tsx
"use client";

import { useState } from "react";
import { AlarmList, type Alarm } from "kazi-ui";

export function Example() {
  const [seen, setSeen] = useState<string[]>(["fan"]);

  const alarms: Alarm[] = [
    {
      id: "bearing",
      name: "Bearing too hot",
      detail: "Pump 3, 91 °C",
      since: "14:02",
      priority: "urgent",
    },
    {
      id: "filter",
      name: "Filter nearly blocked",
      detail: "Line 2, 0.7 bar",
      since: "13:48",
      priority: "medium",
    },
    {
      id: "level",
      name: "Tank level high",
      since: "13:31",
      priority: "high",
      cleared: true,
    },
    {
      id: "fan",
      name: "Fan due for service",
      detail: "Hall B",
      since: "08:15",
      priority: "low",
    },
  ];

  return (
    <AlarmList
      alarms={alarms.map((alarm) => ({
        ...alarm,
        acknowledged: seen.includes(alarm.id),
      }))}
      onAcknowledge={(ids) => setSeen([...seen, ...ids])}
    />
  );
}
```

## Examples

### All quiet

Most of the day it should look like this.

```tsx
<AlarmList empty="No alarms. The last one was at 08:15." />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"Alarms"` | What stands over it. |
| `description` | `ReactNode` |  | A line under the title. |
| `variant` | `"card" \| "plain"` |  | A panel with a line around it, or without one for inside a Dialog. |
| `alarms` | `readonly Alarm[]` | `[]` | The alarms. New ones stand first, and the most urgent of those at the top. |
| `onAcknowledge` | `(ids: readonly string[]) => void` |  | Runs with the ones someone has seen. |
| `empty` | `ReactNode` | `"No alarms"` | What it says without alarms. |
| `priorities` | `Partial<Record<AlarmPriority, string>>` |  | What the priorities are called. |
| `labels` | `Partial<typeof words>` |  | The words on the small parts. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

[Back to the docs](README.md)
