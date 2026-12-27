# Message Actions

Copy, retry and rate buttons under a chat message.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/message-actions-dark.png"><img src="../.github/media/message-actions-light.png" alt="Message Actions" width="560"></picture>

- Copy, another answer, edit, helpful and not helpful
- Only what your app can do shows
- The sign for copy turns into a check
- Actions of your own at the end
- One stop for Tab, and the arrow keys inside

## When to use it

- **Use it when:** Under an answer in a chat.
- **Use something else when:** The buttons belong to selected text. Use Toolbar.

## Usage

```tsx
"use client";

import { MessageActions } from "kazi-ui";

export function Example() {
  return (
    <MessageActions
      text="The first ferry leaves at 6:00."
      onRegenerate={() => {}}
      onEdit={() => {}}
      onRatingChange={() => {}}
    />
  );
}
```

## Examples

### Under an answer

Quiet, so the words come first.

```tsx
<div className="grid w-full max-w-md gap-1">
  <ChatBubble name="Scout">
    The first ferry leaves at 6:00, and the last one at 23:30.
  </ChatBubble>
  <MessageActions
    text="The first ferry leaves at 6:00, and the last one at 23:30."
    onRegenerate={() => {}}
    onRatingChange={() => {}}
  />
</div>
```

### One of your own

It stands after the others.

```tsx
<MessageActions
  text="Bring a coat."
  actions={[{ id: "pin", label: "Keep on top", icon: <PinIcon /> }]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `text` | `string` |  | The words of the message. With them there is a button that copies them. |
| `onRegenerate` | `() => void` |  | Runs when someone wants another answer. Without it, there is no such button. |
| `onEdit` | `() => void` |  | Runs when someone wants to change the message. |
| `rating` | `"up" \| "down" \| null` |  | Whether it was helpful, when you keep it yourself. |
| `defaultRating` | `"up" \| "down" \| null` | `null` | Whether it was helpful, at the start. |
| `onRatingChange` | `(rating: MessageRating) => void` |  | Runs when someone says so, or takes it back. Without it and `rating`, nobody is asked. |
| `actions` | `readonly MessageAction[]` | `[]` | More of your own, after these. |
| `label` | `string` | `"Message actions"` | What the row is, for screen readers. |
| `labels` | `Partial<typeof words>` |  | What the buttons are called. |
| `size` | `"small" \| "medium" \| "large"` | `"small"` | How large it is. |
| `disabled` | `boolean` | `false` | Off, such as while the answer is still being written. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Tab`: To the row, and out of it
- `← →`: From button to button
- `Enter Space`: Do it

[Back to the docs](README.md)
