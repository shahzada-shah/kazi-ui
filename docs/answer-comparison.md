# Answer Comparison

Two answers side by side. People pick the better one.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/answer-comparison-dark.png"><img src="../.github/media/answer-comparison-light.png" alt="Answer Comparison" width="560"></picture>

- Side by side, or one under the other on a phone
- Who wrote them shows after the vote
- Both can be as good
- The vote can be taken back

## When to use it

- **Use it when:** People judge what models write.
- **Use something else when:** You compare plans or products. Use Plan Matrix.

## Usage

```tsx
"use client";

import { AnswerComparison } from "kazi-ui";

export function Example() {
  return (
    <AnswerComparison
      question="Is there a boat on Sunday night?"
      answers={[
        {
          id: "a",
          from: "Prompt 7",
          text: "Yes. The last boat leaves at 22:40 from the north pier.",
        },
        {
          id: "b",
          from: "Prompt 8",
          text: "Boats go every day of the week, and most of them run into the evening. Please look at the timetable.",
        },
      ]}
      onVoteChange={(vote) => console.log(vote)}
    />
  );
}
```

## Examples

### With the names from the start

When nobody needs to guess.

```tsx
<AnswerComparison
  open
  hideSame
  question="Which one is clearer?"
  answers={[
    { id: "a", from: "Ines", text: "Doors close two minutes before." },
    { id: "b", from: "Sam", text: "Come early, since the doors close." },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `description` | `ReactNode` |  | A line under the title. |
| `variant` | `"card" \| "plain"` |  | A panel with a line around it, or without one for inside a Dialog. |
| `question` | `ReactNode` |  | What was asked. |
| `answers` | `readonly ComparedAnswer[]` | `[]` | The two answers. |
| `vote` | `string \| null` |  | The id of the better one, or `"same"`, when you keep it yourself. |
| `defaultVote` | `string \| null` | `null` | The id of the better one at the start. |
| `onVoteChange` | `(vote: string \| null) => void` |  | Runs when someone votes. |
| `open` | `boolean` | `false` | Lets people see who wrote them before they vote. |
| `hideSame` | `boolean` | `false` | Leaves out the button for when both are as good. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

[Back to the docs](README.md)
