# Feedback

Asks for a rating and a comment.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/feedback-dark.png"><img src="../.github/media/feedback-light.png" alt="Feedback" width="560"></picture>

- Stars and a field for words
- Waits while it is sent, and says so when it fails
- Then a thank you takes its place

## When to use it

- **Use it when:** Someone has just finished something.
- **Use something else when:** You only want the stars. Use Rating.

## Usage

```tsx
"use client";

import { Feedback } from "kazi-ui";

export function Example() {
  return (
    <Feedback
      title="How was the trip?"
      onSend={(answer) => console.log(answer)}
    />
  );
}
```

## Examples

### Only the stars

In a panel of your own.

```tsx
<Feedback
  variant="plain"
  hideComment
  title="Was this page of help?"
  sendLabel="Tell us"
  className="max-w-xs"
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `string` | `"How was it?"` | What is asked. |
| `onSend` | `(answer: FeedbackAnswer) => void \| Promise<unknown>` |  | Runs with the stars and the words. While it works, the button waits. If it fails, people can try again. |
| `max` | `number` | `5` | How many stars there are. |
| `hideComment` | `boolean` | `false` | Leaves out the field for words. |
| `commentLabel` | `string` | `"Anything else?"` | What stands above the field for words. |
| `placeholder` | `string` |  | What the empty field says. |
| `sendLabel` | `string` | `"Send"` | What the button says. |
| `sentTitle` | `string` | `"Thank you"` | What it says once it is sent. |
| `sentLabel` | `ReactNode` | `"We read every one of them."` | What it says once it was sent. |
| `failedLabel` | `string` | `"That did not work. Try again."` | What it says when sending failed. |
| `variant` | `"card" \| "plain"` | `"card"` | A panel with a line around it, or only what is in it. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<form>` does.

[Back to the docs](README.md)
