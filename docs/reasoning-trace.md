# Reasoning Trace

The steps an assistant took, folded away until someone opens them.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/reasoning-trace-dark.png"><img src="../.github/media/reasoning-trace-light.png" alt="Reasoning Trace" width="560"></picture>

- Folds into one line
- Marks what is done, what runs, what waits and what failed, by shape and in words
- Its status is read out

## When to use it

- **Use it when:** People want to know how an answer came to be.
- **Use something else when:** Only one thing runs. Use Thinking Orbs.

## Usage

```tsx
import { ReasoningTrace } from "kazi-ui";

export function Example() {
  return (
    <ReasoningTrace
      defaultOpen
      status="Looking at the timetable"
      steps={[
        { id: "1", label: "Found the lines that cross the bay" },
        {
          id: "2",
          label: "Comparing how long they take",
          detail: "Three of them run on Friday.",
          state: "current",
        },
        { id: "3", label: "Write the answer", state: "waiting" },
      ]}
    />
  );
}
```

## Examples

### When it is done

Closed, it takes one line.

```tsx
<ReasoningTrace
  status="Thought for 12 seconds"
  steps={[
    { id: "1", label: "Read the timetable" },
    {
      id: "2",
      label: "Asked for the weather",
      state: "failed",
      detail: "There was no answer.",
    },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `steps` | `readonly Step[]` |  | The steps so far, in order. |
| `status` | `string` | `"Thinking"` | What it is doing, or what it did. It is read out when it changes. |
| `open` | `boolean` |  | Whether the steps show, when you keep it yourself. |
| `defaultOpen` | `boolean` | `false` | Whether they show at the start. |
| `onOpenChange` | `(open: boolean) => void` |  | Called when it opens or closes. |
| `labels` | `Partial<Record<RunState, string>>` |  | What screen readers hear for the marks. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Enter, Space`: Opens and closes it

[Back to the docs](README.md)
