# Goal Tracker

Goals with key results and progress.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/goal-tracker-dark.png"><img src="../.github/media/goal-tracker-light.png" alt="Goal Tracker" width="560"></picture>

- Each goal has results that say when you are there
- Numbers in words, next to a bar
- Counts down as well as up
- Who looks after it, and until when

## When to use it

- **Use it when:** A team works toward a few goals for some months.
- **Use something else when:** They are things to do. Use Kanban Board or Sortable List.

## Usage

```tsx
import { GoalTracker } from "kazi-ui";

export function Example() {
  return (
    <GoalTracker
      objectives={[
        {
          id: "time",
          title: "Boats leave when they say they do",
          owner: "Ines Duarte",
          due: "Until March",
          results: [
            {
              id: "a",
              label: "Boats on time",
              value: 91,
              target: 95,
              start: 80,
              unit: "%",
            },
            {
              id: "b",
              label: "Minutes late, on average",
              value: 4,
              target: 2,
              start: 9,
            },
          ],
        },
        {
          id: "quiet",
          title: "The harbor is quieter at night",
          owner: "Sam Okafor",
          results: [
            {
              id: "c",
              label: "Electric boats",
              value: 3,
              target: 8,
              unit: "boats",
            },
          ],
        },
      ]}
    />
  );
}
```

## Examples

### Closed at the start

People open what they want.

```tsx
<GoalTracker
  title="This spring"
  defaultOpen={[]}
  objectives={[
    {
      id: "1",
      title: "More people come by boat",
      due: "Until June",
      results: [{ id: "a", label: "Tickets", value: 18200, target: 25000 }],
    },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"Goals"` | What stands over it. |
| `description` | `ReactNode` |  | A line under the title. |
| `variant` | `"card" \| "plain"` |  | A panel with a line around it, or without one for inside a Dialog. |
| `objectives` | `readonly Objective<Result>[]` | `[]` | What you want to reach, with how you know that you did. |
| `defaultOpen` | `readonly string[]` |  | The ids that are open at the start. Left out, all of them are. |
| `empty` | `ReactNode` | `"No goals yet"` | What it says when there are none. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

[Back to the docs](README.md)
