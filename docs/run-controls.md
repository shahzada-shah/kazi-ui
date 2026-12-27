# Run Controls

Pause, resume and stop buttons for an agent's run.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/run-controls-dark.png"><img src="../.github/media/run-controls-light.png" alt="Run Controls" width="560"></picture>

- Running, paused, waiting for you, done, failed and stopped, each with a sign and a word
- Time, step and tokens on one line
- Counts on by itself between two answers from your app
- Asks once more before it stops for good

## When to use it

- **Use it when:** An agent works for longer than a few seconds.
- **Use something else when:** It is over in a moment. Use a Loader.

## Usage

```tsx
"use client";

import { RunControls } from "kazi-ui";

export function Example() {
  return (
    <RunControls
      status="running"
      detail="Reading the timetable"
      seconds={84}
      step={3}
      steps={8}
      tokens={18400}
      onPause={() => console.log("Pause")}
      onCancel={() => console.log("Stop")}
    />
  );
}
```

## Examples

### Each state

They look different without any color.

```tsx
<RunControls
  status="paused"
  seconds={84}
  step={3}
  steps={8}
  onResume={() => console.log("Go on")}
  onCancel={() => console.log("Stop")}
/>
<RunControls
  status="waiting"
  detail="May it send the message?"
  seconds={96}
/>
<RunControls
  status="completed"
  detail="The timetable is ready"
  seconds={212}
  step={8}
  steps={8}
  tokens={51200}
/>
<RunControls
  status="failed"
  detail="The gate did not answer"
  seconds={31}
  step={2}
  steps={8}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `status` | `"running" \| "paused" \| "waiting" \| "completed" \| "failed" \| "canceled"` | `"running"` | How it stands. |
| `detail` | `ReactNode` |  | What it does now, or why it stopped. |
| `seconds` | `number` | `0` | Seconds it ran so far. It counts on by itself while it runs. |
| `step` | `number` |  | The step it is at. |
| `steps` | `number` |  | How many steps there are, when that is known. |
| `tokens` | `number` |  | How many tokens it used. |
| `onPause` | `() => void` |  | Runs when someone holds it. Without it, there is no button for that. |
| `onResume` | `() => void` |  | Runs when someone lets it go on. |
| `onCancel` | `() => void \| Promise<unknown>` |  | Runs when someone stops it for good, after they said so twice. |
| `label` | `string` | `"Run"` | What runs, for screen readers. |
| `variant` | `"card" \| "plain"` | `"card"` | A panel with a line around it, or only the row. |
| `labels` | `Partial<typeof words>` |  | The words it uses. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
