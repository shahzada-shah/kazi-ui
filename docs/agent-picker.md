# Agent Picker

Chooses which agent takes a task.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/agent-picker-dark.png"><img src="../.github/media/agent-picker-light.png" alt="Agent Picker" width="560"></picture>

- What each one does, and what it is good at
- Whether it is ready, at work or offline, in words and with a shape
- A search in names, roles and skills
- One that is offline cannot be chosen
- Three sizes

## When to use it

- **Use it when:** There is more than one agent, and people know which one they want.
- **Use something else when:** They choose what an agent thinks with. Use Model Picker.

## Usage

```tsx
import { AgentPicker } from "kazi-ui";

export function Example() {
  return (
    <AgentPicker
      defaultValue="scout"
      agents={[
        {
          id: "scout",
          name: "Scout",
          role: "Finds and compares sources",
          tags: ["Web", "Papers"],
          status: "ready",
        },
        {
          id: "clerk",
          name: "Clerk",
          role: "Reads bills and fills in tables",
          tags: ["Files"],
          status: "busy",
        },
        {
          id: "pilot",
          name: "Pilot",
          role: "Uses websites for you",
          tags: ["Browser"],
          status: "offline",
        },
      ]}
    />
  );
}
```

## Examples

### In a row of a form

Only the name.

```tsx
<AgentPicker
  size="small"
  search={false}
  defaultValue="scout"
  agents={[
    { id: "scout", name: "Scout", status: "ready" },
    { id: "clerk", name: "Clerk", status: "ready" },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `agents` | `readonly PickableAgent[]` | `[]` | The agents to choose from. |
| `value` | `string` |  | The one that is chosen, when you keep it yourself. |
| `defaultValue` | `string` | `""` | The one that is chosen at the start. |
| `onValueChange` | `(id: string) => void` |  | Runs when another one is chosen. |
| `search` | `string \| false` | `"Search by name or skill"` | What the search field says, or `false` for none. |
| `placeholder` | `string` | `"Choose an agent"` | What stands on the button before one is chosen. |
| `label` | `string` | `"Agent"` | What is chosen, for screen readers. |
| `labels` | `Partial<Record<AgentStatus, string>>` |  | The words for how an agent stands. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large the button is. |
| `disabled` | `boolean` | `false` | Off: it can be seen, and not used. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Enter Space ↓`: Open the list
- `↑  ↓`: Go through it
- `Enter`: Choose
- `Escape`: Close it

[Back to the docs](README.md)
