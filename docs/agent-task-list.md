# Agent Task List

An agent's to-do list, checked off as it works.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/agent-task-list-dark.png"><img src="../.github/media/agent-task-list-light.png" alt="Agent Task List" width="560"></picture>

- Done, running, waiting and failed, by shape and in words
- Counts what is done
- A line more for each task

## When to use it

- **Use it when:** An agent works through a few things.
- **Use something else when:** People go through steps themselves. Use Stepper.

## Usage

```tsx
import { AgentTaskList } from "kazi-ui";

export function Example() {
  return (
    <AgentTaskList
      title="Plan the trip"
      tasks={[
        { id: "1", label: "Find a boat on Friday", state: "done" },
        {
          id: "2",
          label: "Hold two seats",
          detail: "Asking the Bay line",
          state: "current",
        },
        { id: "3", label: "Send you the tickets" },
      ]}
    />
  );
}
```

## Examples

### Only the list

For a panel of your own.

```tsx
<AgentTaskList
  variant="plain"
  title="Clean up"
  className="max-w-xs"
  tasks={[
    {
      id: "1",
      label: "Remove old photos",
      state: "failed",
      detail: "The folder is locked.",
    },
    { id: "2", label: "Sort the rest" },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `tasks` | `readonly AgentTask[]` | `[]` | The tasks, in the order they are done. |
| `title` | `string` | `"Tasks"` | What stands over them. |
| `variant` | `"card" \| "plain"` | `"card"` | A panel with a line around it, or only the list. |
| `countLabel` | `(done: number, all: number) => string` | `(done, all) => `${done} of ${all}`` | Says how many are done. |
| `labels` | `Partial<Record<RunState, string>>` |  | What screen readers hear for the marks. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
