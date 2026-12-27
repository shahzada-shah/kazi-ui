# Error Retry

An error message with a button to try again.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/error-retry-dark.png"><img src="../.github/media/error-retry-light.png" alt="Error Retry" width="560"></picture>

- What went wrong, and what people can do
- What they wrote stays, and they can change it
- The exact error is folded away, and can be copied
- It waits while it tries, and says when it failed again
- Screen readers hear it at once

## When to use it

- **Use it when:** One answer or one request failed, and trying again can help.
- **Use something else when:** It is news for the whole page. Use Alert or Banner.

## Usage

```tsx
"use client";

import { ErrorRetry } from "kazi-ui";

export function Example() {
  return (
    <ErrorRetry
      title="The answer did not come"
      defaultInput="Which ferry can I take with a bicycle on Sunday?"
      details={"503 Service Unavailable\nrequest: req_01HX9\nafter: 30.0 s"}
      onRetry={() => new Promise((done) => setTimeout(done, 1200))}
    >
      The harbor was too busy. What you wrote is still here.
    </ErrorRetry>
  );
}
```

## Examples

### In a list

Only a line and a button.

```tsx
<ErrorRetry
  variant="plain"
  title="These crossings did not load"
  onRetry={() => {}}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"Something went wrong"` | What did not work, in a few words. |
| `children` | `ReactNode` |  | What people can do about it. |
| `input` | `string` |  | What they wrote, so nothing is lost. |
| `defaultInput` | `string` | `""` | The same at the start, when you do not keep it. People can change it. |
| `onInputChange` | `(input: string) => void` |  | Runs when they change what they wrote. |
| `inputLabel` | `string` | `"What you wrote"` | What stands over what they wrote. |
| `details` | `string` |  | The exact words of the error, folded away. |
| `onRetry` | `(input: string) => unknown` |  | Tries it once more, with what they wrote. Give back a promise, and it waits. |
| `actions` | `ReactNode` |  | Something else to do, such as a Button that sends a report. |
| `variant` | `"card" \| "plain"` | `"card"` | A panel with a line around it, or only what is in it. |
| `labels` | `Partial<typeof words>` |  | The words on the small parts. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Enter`: Try again, or open the details

[Back to the docs](README.md)
