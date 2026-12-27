# Step Player

Plays through a set of steps, with a bar to drag.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/step-player-dark.png"><img src="../.github/media/step-player-light.png" alt="Step Player" width="560"></picture>

- Play, stop, one back and one on
- A bar to drag through the steps
- The name of the step under it
- It waits while someone holds the bar
- At the end it stops, and playing starts over
- It never plays by itself unless you say so

## When to use it

- **Use it when:** Something changes step by step, such as a route or a drawing.
- **Use something else when:** It is a video. Use Video.

## Usage

```tsx
"use client";

import { StepPlayer } from "kazi-ui";

export function Example() {
  return (
    <StepPlayer
      label="The way to North Pier"
      steps={[
        "Leave West Bay",
        "Past the lighthouse",
        "Under the bridge",
        "Slow down",
        "At North Pier",
      ]}
      defaultValue={1}
      onValueChange={(step) => console.log(step)}
    />
  );
}
```

## Examples

### Only a number of steps

Without names, and faster.

```tsx
<StepPlayer label="Tide" steps={24} interval={500} />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `steps` | `number \| readonly string[]` | `1` | The steps: how many, or the name of each. |
| `value` | `number` |  | The step it is at, from 0, when you keep it yourself. |
| `defaultValue` | `number` | `0` | The step it starts at. |
| `onValueChange` | `(step: number) => void` |  | Runs when it goes to another step. |
| `playing` | `boolean` |  | Whether it plays, when you keep it yourself. |
| `defaultPlaying` | `boolean` | `false` | Whether it plays at the start. |
| `onPlayingChange` | `(playing: boolean) => void` |  | Runs when it starts or stops. |
| `interval` | `number` | `2000` | How long a step stays, in milliseconds. |
| `label` | `string` | `"Steps"` | What it plays, for screen readers. |
| `showName` | `boolean` |  | Writes the name of the step under the bar. |
| `labels` | `Partial<typeof words>` |  | What the buttons are called. |
| `disabled` | `boolean` | `false` |  |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `← →`: One step back, or on
- `Home, End`: The first and the last
- `Space`: Press the button that has the focus

[Back to the docs](README.md)
