# Audio Trimmer

A waveform with two handles to cut a clip.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/audio-trimmer-dark.png"><img src="../.github/media/audio-trimmer-light.png" alt="Audio Trimmer" width="560"></picture>

- Bars that show how loud it is
- An end on each side, for the mouse, a finger or the keyboard
- The start, the end and the length in tenths
- The shortest part people can keep

## When to use it

- **Use it when:** People keep one part of a recording.
- **Use something else when:** They only listen. Use Audio Player.

## Usage

```tsx
import { AudioTrimmer } from "kazi-ui";

export function Example() {
  return (
    <AudioTrimmer
      duration={24}
      defaultValue={{ from: 7.5, to: 16 }}
      levels={[
        0.19, 0.39, 0.44, 0.55, 0.6, 0.8, 0.68, 1, 0.73, 0.57, 0.71, 0.54, 0.39,
        0.31, 0.29, 0.29, 0.34, 0.37, 0.53, 0.67, 0.76, 0.83, 0.76, 0.82, 0.75,
        0.66, 0.47, 0.39, 0.37, 0.26, 0.28, 0.36, 0.36, 0.55, 0.62, 0.8, 0.92,
        0.77, 0.8, 0.64, 0.68, 0.5, 0.5, 0.33, 0.29, 0.29, 0.35, 0.42, 0.49, 0.59,
        0.84, 0.74, 0.81, 0.8, 0.73, 0.63, 0.58, 0.46, 0.35, 0.22,
      ]}
    />
  );
}
```

## Examples

### Without the bars

You know only how long it is.

```tsx
<AudioTrimmer
  label="Message"
  duration={95}
  min={5}
  height={32}
  className="max-w-xs"
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `duration` | `number` | `60` | How long the sound is, in seconds. |
| `levels` | `readonly number[]` | `[]` | How loud it is along the way, from 0 to 1. Each becomes a bar. |
| `value` | `TrimRange` |  | The part to keep, when you keep it yourself. |
| `defaultValue` | `TrimRange` |  | The part to keep at the start. Left out, it is all of it. |
| `onValueChange` | `(range: TrimRange) => void` |  | Runs while the part changes. |
| `min` | `number` | `1` | The shortest part it lets people keep, in seconds. |
| `label` | `string` | `"Sound"` | What is cut, for screen readers. |
| `ends` | `readonly [start: string, end: string]` | `["Start", "End"]` | The words screen readers hear for the two ends. |
| `height` | `number` | `56` | How high the bars are, in pixels. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Arrow keys`: Move an end by a tenth of a second
- `Shift + Arrow keys`: Move it by a second
- `PageUp, PageDown`: Move it by five seconds
- `Home, End`: Move it as far as it goes

[Back to the docs](README.md)
