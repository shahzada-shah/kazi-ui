# Sequence Chart

The steps a machine goes through, and what each one waits for.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/sequence-chart-dark.png"><img src="../.github/media/sequence-chart-light.png" alt="Sequence Chart" width="560"></picture>

- Steps with what they do, and the condition to go on
- The step that runs is filled, and its condition says whether it is true
- Steps that run at the same time, between double lines
- A way back to an earlier step

## When to use it

- **Use it when:** People have to see where a sequence stands, and what holds it.
- **Use something else when:** People do the steps themselves. Use a Procedure or a Stepper.

## Usage

```tsx
import { SequenceChart } from "kazi-ui";

export function Example() {
  return (
    <SequenceChart
      label="Filling"
      at="fill"
      backTo="Wait for a tank"
      steps={[
        { id: "wait", name: "Wait for a tank", until: "Tank in place", met: true },
        {
          id: "fill",
          name: "Fill",
          does: "Inlet valve open",
          until: "Level over 90%",
          met: false,
        },
        {
          id: "close",
          name: "Close the lid",
          does: "Lid motor runs",
          until: "Lid closed",
        },
      ]}
    />
  );
}
```

## Examples

### At the same time

It goes on once both are done.

```tsx
<SequenceChart
  label="Batch"
  at={["heat", "stir"]}
  steps={[
    { id: "load", name: "Load", until: "Weight reached", met: true },
    {
      together: [
        { id: "heat", name: "Heat", does: "To 80 °C" },
        { id: "stir", name: "Stir", does: "For 5 minutes" },
      ],
      until: "Warm and stirred",
      met: false,
    },
    { id: "empty", name: "Empty" },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `steps` | `readonly (SequenceStep \| SequenceSplit)[]` | `[]` | The steps, from the top. |
| `at` | `string \| readonly string[]` |  | The id of the step that runs, or more than one of a split. |
| `backTo` | `string` |  | The name of the step it goes back to after the last one. |
| `label` | `string` | `"Sequence"` | What it is, for screen readers. |
| `empty` | `ReactNode` | `"No steps"` | What it says without steps. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
