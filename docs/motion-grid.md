# Motion Grid

A small grid of dots with a pattern for each state of an agent.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/motion-grid-dark.png"><img src="../.github/media/motion-grid-light.png" alt="Motion Grid" width="560"></picture>

- Four states: ready, thinking, bringing up to date and done
- Each has a pattern of its own, so it can be told without movement
- Square, or flat for a row of text
- Three sizes, with words beside it if you like

## When to use it

- **Use it when:** A small sign beside a name or a line is enough.
- **Use something else when:** People wait for one thing. Use Spinner or Progress.

## Usage

```tsx
import { MotionGrid } from "kazi-ui";

export function Example() {
  return (
    <MotionGrid state="thinking" size="large">
      Reads the timetable
    </MotionGrid>
  );
}
```

## Examples

### Four states

Without movement each still looks different.

```tsx
<MotionGrid state="idle">Ready</MotionGrid>
<MotionGrid state="thinking">Thinking</MotionGrid>
<MotionGrid state="syncing">Syncing</MotionGrid>
<MotionGrid state="done">Done</MotionGrid>
```

### Flat

As high as a line of text.

```tsx
<MotionGrid shape="wide" state="idle" />
<MotionGrid shape="wide" state="thinking" />
<MotionGrid shape="wide" state="syncing" />
<MotionGrid shape="wide" state="done" />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `state` | `"idle" \| "thinking" \| "syncing" \| "done"` | `"idle"` | How things stand. Each has a pattern of its own, also when nothing moves. |
| `shape` | `"square" \| "wide"` | `"square"` | Five by five dots, or a flat one of seven by three for a row of text. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `label` | `string` |  | What a screen reader says. Left out, it is the state. |
| `children` | `ReactNode` |  | Words beside it, such as what it is doing. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<span>` does.

[Back to the docs](README.md)
