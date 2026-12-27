# Chat Bubble

One message in a chat.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/chat-bubble-dark.png"><img src="../.github/media/chat-bubble-light.png" alt="Chat Bubble" width="560"></picture>

- Came in or was sent, on its own side
- A name, a time and a picture
- On its way, sent, read, or not sent
- Joins up when one person writes several

## When to use it

- **Use it when:** People write to each other, or to an assistant.
- **Use something else when:** It is one note on a page. Use Alert or a Card.

## Usage

```tsx
import { ChatBubble } from "kazi-ui";

export function Example() {
  return (
    <div className="grid w-full gap-3">
      <ChatBubble name="Noor" time="09:41">
        Is the 10:00 still running?
      </ChatBubble>
      <ChatBubble side="sent" time="09:42" state="read">
        Yes, from the north pier.
      </ChatBubble>
    </div>
  );
}
```

## Examples

### Several in a row

Only the last one has a time.

```tsx
<ChatBubble avatar={<Avatar name="Noor Haddad" size={28} />} joined>
  The gate is closed.
</ChatBubble>
<ChatBubble avatar={<Avatar name="Noor Haddad" size={28} />} time="10:03">
  Oh, now it opens.
</ChatBubble>
```

### How far it came

Say it in words when it did not work.

```tsx
<ChatBubble side="sent" state="sending">
  On my way
</ChatBubble>
<ChatBubble side="sent" state="failed" time="10:06">
  See you there
</ChatBubble>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `side` | `"received" \| "sent"` | `"received"` | Whether it came in, or was written here. |
| `children` | `ReactNode` |  | What it says. |
| `name` | `string` |  | Who wrote it. |
| `time` | `string` |  | When, as people read it. |
| `dateTime` | `string` |  | The same for machines. |
| `avatar` | `ReactNode` |  | A picture of them, such as an Avatar. |
| `state` | `"sending" \| "sent" \| "read" \| "failed"` |  | How far a sent one has come. |
| `stateLabel` | `string` |  | Says that, for another language. |
| `variant` | `"outline" \| "soft"` | `"outline"` | A panel with a line around it, or a quiet fill. A sent one is ink. |
| `joined` | `boolean` | `false` | The next one is from the same person, so the corner between them is small. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
