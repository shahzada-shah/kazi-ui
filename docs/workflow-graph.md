# Workflow Graph

Connected steps, drawn as a graph.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/workflow-graph-dark.png"><img src="../.github/media/workflow-graph-light.png" alt="Workflow Graph" width="560"></picture>

- Finds a place for each step by itself
- Lines go around the steps, not through them
- Arrow keys follow the lines
- The same as a list, in plain sentences
- From left to right, or down for a phone

## When to use it

- **Use it when:** People need to see how a flow branches.
- **Use something else when:** One step simply follows the other. Use Stepper or Timeline.

## Usage

```tsx
import { WorkflowGraph } from "kazi-ui";

export function Example() {
  return (
    <WorkflowGraph
      label="A ticket is sold"
      nodes={[
        { id: "ask", label: "Read the question", kind: "Model", state: "done" },
        { id: "seats", label: "Look for seats", kind: "Tool", state: "done" },
        {
          id: "price",
          label: "Work out the price",
          kind: "Tool",
          state: "current",
        },
        { id: "sorry", label: "Offer the next boat", kind: "Model" },
        { id: "send", label: "Send the ticket", kind: "Tool", state: "waiting" },
      ]}
      edges={[
        { from: "ask", to: "seats" },
        { from: "seats", to: "price", label: "Free" },
        { from: "seats", to: "sorry", label: "Full" },
        { from: "price", to: "send" },
        { from: "sorry", to: "send" },
      ]}
    />
  );
}
```

## Examples

### Downward

For a narrow place. A dashed line leads back.

```tsx
<WorkflowGraph
  direction="down"
  label="A check"
  className="max-w-md"
  nodes={[
    { id: "write", label: "Write" },
    { id: "check", label: "Check" },
    { id: "send", label: "Send" },
  ]}
  edges={[
    { from: "write", to: "check" },
    { from: "check", to: "send", label: "Good" },
    { from: "check", to: "write", label: "Not yet" },
  ]}
/>
```

### As a list

People can switch to the drawing.

```tsx
<WorkflowGraph
  defaultView="outline"
  label="Opening"
  nodes={[
    { id: "a", label: "Unlock the gate", state: "done" },
    { id: "b", label: "Check the wind", state: "current" },
    { id: "c", label: "Let people in" },
    { id: "d", label: "Keep it closed" },
  ]}
  edges={[
    { from: "a", to: "b" },
    { from: "b", to: "c", label: "Calm" },
    { from: "b", to: "d", label: "Strong" },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `nodes` | `readonly Node[]` | `[]` | The steps. |
| `edges` | `readonly WorkflowEdge[]` | `[]` | What leads to what. |
| `direction` | `"right" \| "down"` | `"right"` | Which way it goes. Down fits a phone. |
| `selected` | `string \| null` |  | The step that is picked, when you keep it yourself. |
| `onSelectedChange` | `(id: string \| null) => void` |  | Runs when a step is picked. |
| `defaultView` | `"graph" \| "outline"` | `"graph"` | Shows the drawing or the list at the start. |
| `label` | `string` | `"Workflow"` | What it is about, for screen readers. |
| `maxHeight` | `string` | `"28rem"` | How high it may be. The rest scrolls. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `→ ←`: To what comes next, or before
- `↑ ↓`: To the step beside it
- `Home, End`: The first or the last
- `Enter, Space`: Pick a step

[Back to the docs](README.md)
