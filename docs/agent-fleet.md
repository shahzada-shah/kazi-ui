# Agent Fleet

An overview of all running agents. The ones that need help come first.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/agent-fleet-dark.png"><img src="../.github/media/agent-fleet-light.png" alt="Agent Fleet" width="560"></picture>

- In groups: needs you, running, done
- How each one stands, in words
- What each one cost, and all of them together
- Review and try again, right in the row

## When to use it

- **Use it when:** You look after more agents than you can follow one by one.
- **Use something else when:** You want to see what they did at the same time. Use Multi-Agent Timeline.

## Usage

```tsx
"use client";

import { AgentFleet } from "kazi-ui";

export function Example() {
  return (
    <AgentFleet
      onReview={() => {}}
      onRetry={() => {}}
      agents={[
        {
          id: "1",
          name: "Clerk",
          task: "Bills, May",
          state: "review",
          detail: "Wants to pay $ 480",
          spend: 1.24,
        },
        {
          id: "2",
          name: "Pilot",
          task: "Book the paint shop",
          state: "failed",
          detail: "The page did not load",
          spend: 0.31,
        },
        {
          id: "3",
          name: "Scout",
          task: "Compare ferry prices",
          state: "running",
          spend: 0.82,
        },
        {
          id: "4",
          name: "Scribe",
          task: "Harbor notes",
          state: "done",
          spend: 0.4,
        },
      ]}
    />
  );
}
```

## Examples

### Nobody needs you

Groups without anyone do not show.

```tsx
<AgentFleet
  agents={[
    {
      id: "1",
      name: "Scout",
      task: "Compare ferry prices",
      state: "running",
      spend: 0.82,
    },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"Agents"` | What stands over it. |
| `description` | `ReactNode` |  | A line under the title. |
| `variant` | `"card" \| "plain"` |  | A panel with a line around it, or without one for inside a Dialog. |
| `agents` | `readonly Agent[]` | `[]` | The agents. They are put in groups by how they stand. |
| `onReview` | `(id: string) => void` |  | Opens what an agent asks. |
| `onRetry` | `(id: string) => void` |  | Starts an agent again that failed. |
| `currency` | `string` | `"USD"` | What the spend is in, such as `USD`. |
| `locale` | `string` | `"en-US"` | How numbers are written, such as `de-DE`. |
| `empty` | `ReactNode` | `"No agents yet"` | What it says when there are none. |
| `labels` | `Partial<typeof words>` |  | The words on the small parts. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

[Back to the docs](README.md)
