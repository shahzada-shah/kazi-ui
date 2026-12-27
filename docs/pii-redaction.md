# PII Redaction

Marks private details in a text and hides them, one by one or all at once.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/pii-redaction-dark.png"><img src="../.github/media/pii-redaction-light.png" alt="PII Redaction" width="560"></picture>

- Each private part says what it is, in a word
- Hide or show one, or all of them
- Your app gets the text as it reads then
- Starts with everything hidden

## When to use it

- **Use it when:** People check a text before it goes to a model or to someone else.
- **Use something else when:** You need to find what is private. Your app does that, and this shows it.

## Usage

```tsx
"use client";

import { PiiRedaction } from "kazi-ui";

export function Example() {
  return (
    <PiiRedaction
      text="Ines Duarte called from 555 0142. Send the ticket to ines@example.com."
      spans={[
        { id: "1", start: 0, end: 11, kind: "Name" },
        { id: "2", start: 24, end: 32, kind: "Phone" },
        { id: "3", start: 53, end: 69, kind: "Email" },
      ]}
      onHiddenChange={(ids, text) => console.log(text)}
    />
  );
}
```

## Examples

### Starts with all of it shown

People hide what they want to.

```tsx
<PiiRedaction
  title="Before you share"
  defaultHidden={[]}
  text="Meet Sam at 12 Harbor Road."
  spans={[
    { id: "1", start: 5, end: 8, kind: "Name" },
    { id: "2", start: 12, end: 26, kind: "Address" },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"What is private"` | What stands over it. |
| `text` | `string` | `""` | All of the text. |
| `spans` | `readonly PrivateSpan[]` | `[]` | What is private in it. Your app finds it. |
| `hidden` | `readonly string[]` |  | The ids of what is hidden, when you keep them yourself. |
| `defaultHidden` | `readonly string[]` |  | The ids of what is hidden at the start. Left out, it is all of it. |
| `onHiddenChange` | `(ids: readonly string[], text: string) => void` |  | Runs with what is hidden, and with the text as it reads then. |
| `variant` | `"card" \| "plain"` | `"card"` | A panel with a line around it, or without one. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

[Back to the docs](README.md)
