# Prompt Composer

The message box of an AI chat, with attachments and a stop button.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/prompt-composer-dark.png"><img src="../.github/media/prompt-composer-light.png" alt="Prompt Composer" width="560"></picture>

- Grows with the text, then scrolls
- Enter sends, Shift and Enter starts a new line
- The same button stops an answer
- A row for buttons of your own

## When to use it

- **Use it when:** People talk to an assistant, or to each other.
- **Use something else when:** It is a longer text to keep. Use Editor.

## Usage

```tsx
"use client";

import { PromptComposer } from "kazi-ui";

export function Example() {
  return (
    <PromptComposer
      placeholder="Ask about the boats"
      onSend={(text) => console.log(text)}
    />
  );
}
```

## Examples

### While it answers

The button stops it. What is written stays.

```tsx
<PromptComposer
  running
  label="Your question"
  defaultValue="And which one is the fastest?"
  onStop={() => console.log("Stopped")}
/>
```

### Your own buttons

They stand at the start of the row.

```tsx
<PromptComposer
  actions={
    <Button size="small" variant="quiet" icon={<GlobeIcon />}>
      Search
    </Button>
  }
  hint="It can be wrong. Check what matters."
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string` |  | What is written, when you keep it yourself. |
| `defaultValue` | `string` | `""` | What is written at the start. |
| `onValueChange` | `(value: string) => void` |  | Called with the text, as it is typed. |
| `onSend` | `(value: string) => void` |  | Runs with the words, on Enter or with the button. The field is empty after that. |
| `running` | `boolean` | `false` | An answer is on its way. The button then stops it. |
| `onStop` | `() => void` |  | Runs when someone stops it. |
| `actions` | `ReactNode` |  | Buttons at the start of the row under the words. |
| `label` | `string` | `"Message"` | What the field is, for screen readers. |
| `placeholder` | `string` | `"Ask anything"` | What the empty field says. |
| `hint` | `ReactNode` |  | A line under it. |
| `maxRows` | `number` | `8` | How many lines it grows to before it scrolls. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `disabled` | `boolean` | `false` | Off: it can be seen, and not used. |
| `sendLabel` | `string` | `"Send"` | What the buttons are called. |
| `stopLabel` | `string` | `"Stop"` | What the button that stops the answer is called. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Enter`: Sends it
- `Shift and Enter`: Starts a new line

[Back to the docs](README.md)
