# Conversation

A chat between people, with messages grouped by sender.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/conversation-dark.png"><img src="../.github/media/conversation-light.png" alt="Conversation" width="560"></picture>

- Messages of one person after another stand together
- The name comes first, the time last
- Pictures, such as Avatar
- Built on Chat Bubble

## When to use it

- **Use it when:** Two or more people write to each other.
- **Use something else when:** There is one message. Use Chat Bubble.

## Usage

```tsx
import { Avatar, Conversation } from "kazi-ui";

export function Example() {
  return (
    <Conversation
      me="Maya"
      avatar={(name) => <Avatar name={name} size={28} />}
      messages={[
        { id: "1", from: "Leo", text: "The boat is early today." },
        { id: "2", from: "Leo", text: "Shall I hold a seat?", time: "09:12" },
        {
          id: "3",
          from: "Maya",
          text: "Yes, by the window.",
          time: "09:13",
          state: "read",
        },
      ]}
    />
  );
}
```

## Examples

### Quiet

Small, and without lines.

```tsx
<Conversation
  variant="soft"
  size="small"
  className="max-w-xs"
  messages={[
    { id: "1", from: "Crew", text: "Pier 4 is open again." },
    { id: "2", from: "You", text: "Thank you!" },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `messages` | `readonly ConversationMessage[]` | `[]` | The messages, the oldest first. |
| `me` | `string` | `"You"` | Whose side it is. Their messages stand at the end. |
| `avatar` | `(from: string) => ReactNode` |  | The picture of someone, such as an Avatar. |
| `variant` | `ChatBubbleProps["variant"]` |  | How the messages look, as in Chat Bubble. |
| `size` | `ChatBubbleProps["size"]` |  | How large the messages are. |
| `label` | `string` | `"Conversation"` | What it is, for screen readers. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
