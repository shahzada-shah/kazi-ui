# Stage Line

Work that goes through stages, and what was sent back.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/stage-line-dark.png"><img src="../.github/media/stage-line-light.png" alt="Stage Line" width="560"></picture>

- Done, running, waiting and failed, each with a mark of its own
- What was sent back has a line to where it went, with how often and why
- How many wait in front of a stage
- Stages can be buttons
- Scrolls sideways on a phone

## When to use it

- **Use it when:** Work passes several people or agents, and sometimes goes back.
- **Use something else when:** One person fills in the steps. Use a Stepper.

## Usage

```tsx
import { StageLine } from "kazi-ui";

export function Example() {
  return (
    <StageLine
      label="Article 482"
      stages={[
        { id: "plan", name: "Plan", state: "done", detail: "Mara" },
        { id: "write", name: "Write", state: "done", detail: "Writer" },
        { id: "check", name: "Check facts", state: "current", detail: "Checker" },
        { id: "edit", name: "Edit", waiting: 2 },
        { id: "publish", name: "Publish" },
      ]}
      returns={[{ from: "check", to: "write", count: 2, label: "Missing source" }]}
    />
  );
}
```

## Examples

### Press a stage

Use it as the menu for what is shown under it.

```tsx
const [stage, setStage] = useState("test");

<StageLine
  label="Release"
  selected={stage}
  onStagePress={setStage}
  stages={[
    { id: "build", name: "Build", state: "done" },
    { id: "test", name: "Test", state: "failed" },
    { id: "ship", name: "Ship" },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `stages` | `readonly LineStage[]` | `[]` | The stages, in order. |
| `returns` | `readonly LineReturn[]` | `[]` | What was sent back. Each has a line of its own under the stages. |
| `label` | `string` | `"Stages"` | What it is, for screen readers. |
| `selected` | `string` |  | The one that is picked. |
| `onStagePress` | `(id: string) => void` |  | Makes the stages buttons. It gets the id of the one that was pressed. |
| `words` | `Partial<Record<RunState, string>>` |  | What the states are called, for screen readers. |
| `empty` | `ReactNode` | `"No stages yet"` | What it says without stages. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
