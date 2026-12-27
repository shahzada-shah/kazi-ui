# Agent Plan

An agent's plan, to edit and approve before it starts.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/agent-plan-dark.png"><img src="../.github/media/agent-plan-light.png" alt="Agent Plan" width="560"></picture>

- People change a step where it stands
- They add one, take one away, or move it, also with the keyboard
- Nothing runs until someone says yes
- After that it can only be read
- Waits while your app takes the answer, and says when that failed

## When to use it

- **Use it when:** The work takes long, costs something, or changes things.
- **Use something else when:** The work is under way. Use Agent Task List.

## Usage

```tsx
"use client";

import { AgentPlan } from "kazi-ui";

export function Example() {
  return (
    <AgentPlan
      title="Move the timetable to the new site"
      onApprove={() => {}}
      onDecline={() => {}}
      defaultSteps={[
        {
          id: "1",
          text: "Read the old timetable",
          detail: "Four piers, June to August",
        },
        { id: "2", text: "Check the times with the harbor office" },
        { id: "3", text: "Write the new page" },
      ]}
    />
  );
}
```

## Examples

### After a yes

The steps stay, and cannot be changed.

```tsx
<AgentPlan
  approved
  title="Close the summer season"
  defaultSteps={[
    { id: "1", text: "Count the tickets" },
    { id: "2", text: "Send the last bills" },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"Plan"` | What stands over it. |
| `description` | `ReactNode` |  | A line under the title. |
| `variant` | `"card" \| "plain"` |  | A panel with a line around it, or without one for inside a Dialog. |
| `steps` | `readonly Step[]` |  | The steps in their order, when you keep them yourself. |
| `defaultSteps` | `readonly Step[]` | `[]` | The steps at the start. |
| `onStepsChange` | `(steps: readonly Step[]) => void` |  | Runs when a step is written, added, moved or taken away. |
| `onApprove` | `(steps: readonly Step[]) => unknown` |  | Runs with the steps as they are now, once someone says yes. Give back a promise, and it waits. |
| `onDecline` | `() => void` |  | Runs when someone says no. Without it, there is no button for that. |
| `approved` | `boolean` |  | It was approved, so it cannot be changed any more. |
| `labels` | `Partial<typeof words>` |  | The words on the small parts. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

## Keyboard

- `Enter`: Change a step, and keep what was written
- `Escape`: Leave it as it was
- `Space, then ↑  ↓`: Move a step by its handle

[Back to the docs](README.md)
