# Suggestion Banner

Suggests one edit, to accept or dismiss.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/suggestion-banner-dark.png"><img src="../.github/media/suggestion-banner-light.png" alt="Suggestion Banner" width="560"></picture>

- What there is now, and what there would be
- Apply it, or leave it
- Waits while your app makes the change, and says when that failed
- Folds away when nobody wants it
- Room for a preview of your own

## When to use it

- **Use it when:** An assistant sees something small that could be better.
- **Use something else when:** There is a whole text to go through. Use Draft Review.

## Usage

```tsx
"use client";

import { SuggestionBanner } from "kazi-ui";

export function Example() {
  return (
    <SuggestionBanner
      title="Make the first line shorter"
      before="We would like to let you know that the ferry leaves at 9:30."
      after="The ferry leaves at 9:30."
      onApply={() => new Promise((done) => setTimeout(done, 900))}
    />
  );
}
```

## Examples

### Without the words

When the title says it all.

```tsx
<SuggestionBanner title="Add the price of a bicycle to this page" />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"Suggestion"` | What is suggested, in one line. |
| `before` | `ReactNode` |  | The words as they are now. |
| `after` | `ReactNode` |  | The words as they would be. |
| `children` | `ReactNode` |  | More about it, such as a preview of your own. |
| `state` | `"open" \| "applied" \| "dismissed"` |  | What became of it, when you keep it yourself. |
| `defaultState` | `"open" \| "applied" \| "dismissed"` | `"open"` | What became of it, at the start. |
| `onStateChange` | `(state: SuggestionState) => void` |  | Runs when that changes. |
| `onApply` | `() => void \| Promise<unknown>` |  | Makes the change. With a promise it waits, and says when that failed. |
| `onDismiss` | `() => void` |  | Runs when someone does not want it. It then folds away. |
| `icon` | `ReactNode` | `<LightbulbIcon />` | The sign at the front. `null` for none. |
| `labels` | `Partial<typeof words>` |  | What the buttons and the messages say. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
