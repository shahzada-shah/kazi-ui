# Ladder Diagram

Rungs of contacts and coils, with the power that gets through.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/ladder-diagram-dark.png"><img src="../.github/media/ladder-diagram-light.png" alt="Ladder Diagram" width="560"></picture>

- Contacts that are normally open or closed, branches and coils
- Coils that follow, set or reset
- Lines are thick where power gets through, and thin where it stops
- Point at a tag, and it is marked everywhere it is used
- Each rung is one plain sentence for a screen reader

## When to use it

- **Use it when:** Someone has to see why a machine does not start.
- **Use something else when:** It is a flow of tasks. Use a Workflow Graph.

## Usage

```tsx
import { LadderDiagram, type LadderRung } from "kazi-ui";

export function Example() {
  const rungs: LadderRung[] = [
    {
      id: "run",
      note: "Pump runs from start until stop",
      when: [
        { any: [[{ tag: "Start" }], [{ tag: "Pump" }]] },
        { tag: "Stop", not: true },
        { tag: "Overload", not: true },
      ],
      then: { tag: "Pump" },
    },
    {
      id: "lamp",
      note: "Lamp shows a fault",
      when: [{ tag: "Overload" }],
      then: { tag: "Fault lamp" },
    },
  ];

  return (
    <LadderDiagram label="Pump control" rungs={rungs} on={["Pump"]} />
  );
}
```

## Examples

### Set and reset

The first rung turns the tag on, and it stays on until the second turns it off.

```tsx
const rungs: LadderRung[] = [
  {
    id: "set",
    note: "Door opened",
    when: [{ tag: "Door open" }],
    then: { tag: "Alarm", kind: "set" },
  },
  {
    id: "reset",
    note: "Someone was there",
    when: [{ tag: "Reset" }, { tag: "Door open", not: true }],
    then: { tag: "Alarm", kind: "reset" },
  },
];

<LadderDiagram rungs={rungs} on={["Door open", "Alarm"]} />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `rungs` | `readonly LadderRung[]` | `[]` | The rungs, from the top. |
| `on` | `readonly string[]` | `[]` | The tags that are on. |
| `label` | `string` | `"Ladder diagram"` | What it is, for screen readers. |
| `onTagPress` | `(tag: string) => void` |  | Runs with the name of a tag someone pressed. |
| `empty` | `ReactNode` | `"No rungs"` | What it says without rungs. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
