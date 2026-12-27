# Comment Thread

Comments with replies, and a button to resolve them.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/comment-thread-dark.png"><img src="../.github/media/comment-thread-light.png" alt="Comment Thread" width="560"></picture>

- Answers under what they answer
- Resolve it, and open it again
- Waits for your app, and keeps the words when that fails
- Enter sends, and Escape goes back
- Only to read, where people cannot write

## When to use it

- **Use it when:** People talk about a part of something, such as a plan or a page.
- **Use something else when:** They talk to each other about anything. Use Conversation.

## Usage

```tsx
"use client";

import { CommentThread } from "kazi-ui";

export function Example() {
  return (
    <CommentThread
      title="West pier"
      defaultComments={[
        {
          id: "1",
          author: "Noor Haddad",
          time: "9:40",
          text: "Can we open the gate a little earlier on Saturday?",
          replies: [
            {
              id: "2",
              author: "Sam Okafor",
              time: "9:52",
              text: "From 7:30 would work for us.",
            },
          ],
        },
      ]}
      onSend={(text, replyTo) => console.log(text, replyTo)}
    />
  );
}
```

## Examples

### Settled

Nobody can add to it until it is open again.

```tsx
<CommentThread
  defaultResolved
  title="Ticket price"
  className="max-w-md"
  defaultComments={[
    {
      id: "1",
      author: "Ines Duarte",
      time: "Monday",
      text: "Four dollars for the short trip.",
    },
  ]}
/>
```

### Only to read

For a guest.

```tsx
<CommentThread
  readOnly
  variant="plain"
  title="Notes"
  className="max-w-md"
  defaultComments={[
    {
      id: "1",
      author: "Sam Okafor",
      time: "Friday",
      text: "The lighthouse is closed in May.",
    },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `comments` | `readonly ThreadComment[]` |  | The comments, when you keep them yourself. |
| `defaultComments` | `readonly ThreadComment[]` | `[]` | The comments at the start. |
| `onSend` | `(text: string, replyTo?: string) => void \| Promise<unknown>` |  | Runs with a new one, and the id of what it answers. With a promise it waits, and keeps the words when that fails. |
| `me` | `string` | `"You"` | Whose words the new ones are. |
| `title` | `ReactNode` | `"Comments"` | What it is about. |
| `resolved` | `boolean` |  | Whether it is settled, when you keep that yourself. |
| `defaultResolved` | `boolean` | `false` |  |
| `onResolvedChange` | `(resolved: boolean) => void` |  |  |
| `readOnly` | `boolean` | `false` | Takes away the ways to write, so it can only be read. |
| `variant` | `"card" \| "plain"` | `"card"` | A surface with a line around it, or nothing. |
| `labels` | `Partial<typeof words>` |  | Your own words for the buttons and messages. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

## Keyboard

- `Enter`: Send
- `Shift Enter`: A new line
- `Esc`: Stop answering

[Back to the docs](README.md)
