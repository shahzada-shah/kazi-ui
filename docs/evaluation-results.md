# Evaluation Results

Compares a new version with the last one, case by case.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/evaluation-results-dark.png"><img src="../.github/media/evaluation-results-light.png" alt="Evaluation Results" width="560"></picture>

- What got worse comes first
- Every count shows the cases behind it
- Says in words what happened to each
- Tells how far it went up or down

## When to use it

- **Use it when:** A prompt or a model changes, and you want to know if it got better.
- **Use something else when:** You compare choices by what matters. Use Decision Matrix.

## Usage

```tsx
import { EvaluationResults } from "kazi-ui";

export function Example() {
  return (
    <EvaluationResults
      name="Prompt 8"
      baseline="prompt 7"
      cases={[
        {
          id: "1",
          name: "Asks for a ticket on a day without boats",
          passed: false,
          passedBefore: true,
          reason: "It sold one.",
        },
        {
          id: "2",
          name: "Asks for the price of a bicycle",
          passed: true,
          passedBefore: false,
        },
        {
          id: "3",
          name: "Writes in Portuguese",
          passed: true,
          passedBefore: true,
        },
        {
          id: "4",
          name: "Asks who the captain is",
          passed: false,
          passedBefore: false,
          reason: "It made up a name.",
        },
        {
          id: "5",
          name: "Wants the money back",
          passed: true,
          passedBefore: true,
        },
      ]}
    />
  );
}
```

## Examples

### The first time

There is nothing to compare with yet.

```tsx
<EvaluationResults
  title="First run"
  cases={[
    { id: "1", name: "Says hello", passed: true },
    {
      id: "2",
      name: "Finds the gate",
      passed: false,
      reason: "It named the wrong one.",
    },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"Evaluation"` | What stands over it. |
| `description` | `ReactNode` |  | A line under the title. |
| `variant` | `"card" \| "plain"` |  | A panel with a line around it, or without one for inside a Dialog. |
| `cases` | `readonly Case[]` | `[]` | What was tried. |
| `name` | `string` | `"New"` | What the new one is called. |
| `baseline` | `string` | `"before"` | What it is compared with. |
| `defaultKind` | `"regression" \| "fix" \| "fail" \| "pass"` |  | Which ones show at the start. Left out, all of them do. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

[Back to the docs](README.md)
