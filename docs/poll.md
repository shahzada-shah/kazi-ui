# Poll

A question with votes shown as bars.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/poll-dark.png"><img src="../.github/media/poll-light.png" alt="Poll" width="560"></picture>

- The choices turn into the result
- Your own has a check and a darker line
- Percent and a count of the votes

## When to use it

- **Use it when:** You ask many people one short thing.
- **Use something else when:** It is part of a form. Use Radio Group.

## Usage

```tsx
import { Poll } from "kazi-ui";

export function Example() {
  return (
    <Poll
      question="When should the last boat leave?"
      options={[
        { value: "23", label: "At 23:00", votes: 42 },
        { value: "00", label: "At midnight", votes: 96 },
        { value: "01", label: "At 01:00", votes: 31 },
      ]}
    />
  );
}
```

## Examples

### After the vote

It starts with an answer.

```tsx
<Poll
  question="Window or aisle?"
  defaultValue="window"
  className="max-w-xs"
  options={[
    { value: "window", label: "Window", votes: 12 },
    { value: "aisle", label: "Aisle", votes: 7 },
  ]}
/>
```

### When it is over

Everyone sees the result.

```tsx
<Poll
  closed
  question="Was the boat on time?"
  className="max-w-xs"
  options={[
    { value: "yes", label: "Yes", votes: 180 },
    { value: "no", label: "No", votes: 20 },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `question` | `string` | `"Which one?"` | What is asked. |
| `options` | `readonly Option[]` |  | The choices, with how many picked each. |
| `value` | `string \| null` |  | What this person picked, when you keep it yourself. |
| `defaultValue` | `string \| null` | `null` | What they picked at the start. |
| `onVote` | `(value: string) => void` |  | Called with the choice, when someone votes. |
| `closed` | `boolean` | `false` | Shows the result without a vote, such as when it is over. |
| `totalLabel` | `(votes: number) => string` | `(votes) => `${votes.toLocaleString("en-US")} ${votes === 1 ? "vote" : "votes"}`` | Says how many voted. |
| `pickedLabel` | `string` | `"Your vote"` | What screen readers hear for their own. |
| `disabled` | `boolean` | `false` | Off: it can be seen, and not used. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
