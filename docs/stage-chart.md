# Stage Chart

Which stage something was in, and when it changed.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/stage-chart-dark.png"><img src="../.github/media/stage-chart-light.png" alt="Stage Chart" width="560"></picture>

- A row for each stage, and a step wherever it changed
- How long each stage took in all
- Point at a part, or go through them with the arrow keys
- Times and lengths in your own words

## When to use it

- **Use it when:** Something goes back and forth between a few stages, such as sleep or a job.
- **Use something else when:** Several things run at once. Use a Gantt Chart or a Trace Waterfall.

## Usage

```tsx
import { StageChart } from "kazi-ui";

export function Example() {
  const spans = [
    { stage: "Awake", from: 0, to: 12 },
    { stage: "Light", from: 12, to: 60 },
    { stage: "Deep", from: 60, to: 118 },
    { stage: "Light", from: 118, to: 150 },
    { stage: "Dream", from: 150, to: 184 },
    { stage: "Light", from: 184, to: 236 },
    { stage: "Deep", from: 236, to: 270 },
    { stage: "Dream", from: 270, to: 330 },
    { stage: "Light", from: 330, to: 402 },
    { stage: "Awake", from: 402, to: 420 },
  ];

  return (
    <StageChart
      label="Last night"
      stages={["Awake", "Dream", "Light", "Deep"]}
      spans={spans}
    />
  );
}
```

## Examples

### A job

It went back to review twice.

```tsx
<StageChart
  label="Ticket 482"
  stages={["Open", "Work", "Review", "Done"]}
  formatTime={(hour) => `${hour}h`}
  formatLength={(hours) => `${hours}h`}
  spans={[
    { stage: "Open", from: 0, to: 5 },
    { stage: "Work", from: 5, to: 16 },
    { stage: "Review", from: 16, to: 20 },
    { stage: "Work", from: 20, to: 25 },
    { stage: "Review", from: 25, to: 27 },
    { stage: "Done", from: 27, to: 30 },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `stages` | `readonly string[]` | `[]` | The stages, from the top. |
| `spans` | `readonly StageSpan[]` | `[]` | When it was in which, in order. |
| `label` | `string` | `"Stages"` | What it shows. |
| `formatTime` | `(at: number) => string` | `hours` | Writes a moment. |
| `formatLength` | `(length: number) => string` | `hours` | Writes how long. |
| `rowHeight` | `number` | `32` | How high each stage is, in pixels. |
| `hideTotals` | `boolean` | `false` | Leaves out how long each stage took in all. |
| `empty` | `ReactNode` | `"Nothing recorded"` | What it says without spans. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `← →`: To the part before or after
- `Home End`: To the first or the last

[Back to the docs](README.md)
