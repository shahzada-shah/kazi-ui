# Survey

A questionnaire that shows one question at a time.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/survey-dark.png"><img src="../.github/media/survey-light.png" alt="Survey" width="560"></picture>

- One of a few, any of a few, a scale, or a few words
- A bar shows how far it is
- Back keeps what was said
- A question can be left out, and then the button says Skip
- At the end people look it over and can change an answer
- The focus goes along to each question

## When to use it

- **Use it when:** You want to hear from people, in a minute or less.
- **Use something else when:** It is one question. Use Feedback.

## Usage

```tsx
"use client";

import { Survey } from "kazi-ui";

export function Example() {
  return (
    <Survey
      title="Your crossing"
      questions={[
        {
          id: "how",
          title: "How was the crossing?",
          kind: "scale",
          ends: ["Rough", "Smooth"],
        },
        {
          id: "why",
          title: "Why did you travel today?",
          options: ["Work", "Family", "A day out"],
        },
        {
          id: "used",
          title: "What did you use on board?",
          kind: "many",
          optional: true,
          options: ["Café", "Deck", "Car deck"],
        },
        { id: "more", title: "Anything else?", kind: "words", optional: true },
      ]}
      onSubmit={(answers) => console.log(answers)}
    />
  );
}
```

## Examples

### Two questions

Without the page at the end.

```tsx
<Survey
  noReview
  title="Repairs"
  thanks="Thank you. The crew reads every answer."
  questions={[
    {
      id: "done",
      title: "Is it repaired?",
      hint: "The door on deck two.",
      options: ["Yes", "Not yet"],
    },
    {
      id: "fast",
      title: "Was it fast enough?",
      kind: "scale",
      max: 7,
      ends: ["Not at all", "Very"],
    },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `questions` | `readonly Question[]` |  | What it asks, one question at a time. |
| `title` | `string` |  | What it is about. |
| `defaultAnswers` | `Readonly<Record<string, SurveyAnswer>>` |  | The answers at the start, by the id of the question. |
| `onAnswersChange` | `(answers: SurveyAnswers) => void` |  | Runs on every change, with all answers so far. |
| `onSubmit` | `(answers: SurveyAnswers) => unknown` |  | Runs at the end, with the answers to what was asked. When it gives a promise, the button waits for it. |
| `noReview` | `boolean` |  | Leaves out the page at the end where people look over what they said. |
| `thanks` | `ReactNode` |  | What it says when it is done. |
| `labels` | `Partial<typeof words>` |  | The words on the buttons and pages. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

## Keyboard

- `↑  ↓`: The answer before, or after
- `Space`: Pick any of a few
- `Tab`: On to the buttons

[Back to the docs](README.md)
