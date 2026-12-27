# Multi-Agent Timeline

What several agents did, one lane each.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/multi-agent-timeline-dark.png"><img src="../.github/media/multi-agent-timeline-light.png" alt="Multi-Agent Timeline" width="560"></picture>

- A lane for each agent, all on one time
- What is done, runs, waits or failed looks different, without color too
- Lines show where one gave something to another
- A line for now, which what still runs reaches
- The arrow keys go from part to part, and from lane to lane
- The one people are at is told below

## When to use it

- **Use it when:** Agents work side by side, and people ask what took so long.
- **Use something else when:** One thing calls another. Use Trace Waterfall.

## Usage

```tsx
import { MultiAgentTimeline } from "kazi-ui";

export function Example() {
  return (
    <MultiAgentTimeline
      now={14000}
      agents={[
        { id: "lead", name: "Lead", detail: "Plans" },
        { id: "scout", name: "Scout", detail: "Reads" },
        { id: "clerk", name: "Clerk", detail: "Writes" },
      ]}
      spans={[
        { id: "plan", agent: "lead", name: "Plan", start: 0, end: 2200 },
        {
          id: "piers",
          agent: "scout",
          name: "Read four piers",
          start: 2400,
          end: 7600,
        },
        {
          id: "office",
          agent: "scout",
          name: "Ask the office",
          start: 7800,
          end: 10200,
          state: "failed",
        },
        { id: "table", agent: "clerk", name: "Make the table", start: 7700 },
        { id: "check", agent: "lead", name: "Check", start: 10400 },
      ]}
      handoffs={[
        { from: "lead", to: "scout", at: 2300 },
        { from: "scout", to: "clerk", at: 7650, label: "the times" },
      ]}
    />
  );
}
```

## Examples

### Without a panel

For inside of a Card.

```tsx
<MultiAgentTimeline
  variant="plain"
  agents={[
    { id: "a", name: "Scout" },
    { id: "b", name: "Clerk" },
  ]}
  spans={[
    { id: "1", agent: "a", name: "Read", start: 0, end: 900 },
    { id: "2", agent: "b", name: "Write", start: 600, end: 1800 },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `agents` | `readonly AgentLane[]` | `[]` | The agents, one lane each. |
| `spans` | `readonly Span[]` | `[]` | What they did, and when. |
| `handoffs` | `readonly AgentHandoff[]` | `[]` | Where one gave something to another. |
| `now` | `number` |  | How far the run is, in milliseconds. A line marks it, and what still runs ends there. |
| `label` | `string` | `"What each agent did"` | What it is, for screen readers. |
| `format` | `(milliseconds: number) => string` | `write` | Writes a time. |
| `variant` | `"card" \| "plain"` | `"card"` | A panel with a line around it, or only the lanes. |
| `empty` | `ReactNode` | `"Nothing has run yet"` | What it says before the first one. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `← →`: The part before, the next one
- `↑  ↓`: The nearest part of another agent
- `Home  End`: The first and the last of this agent

[Back to the docs](README.md)
