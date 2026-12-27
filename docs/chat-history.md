# Chat History

A list of past chats, with search.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/chat-history-dark.png"><img src="../.github/media/chat-history-light.png" alt="Chat History" width="560"></picture>

- The open one is marked by more than its shade
- A field to search them
- Links or buttons

## When to use it

- **Use it when:** People come back to what they talked about.
- **Use something else when:** They move around your app. Use Sidebar.

## Usage

```tsx
import { ChatHistory } from "kazi-ui";

export function Example() {
  return (
    <ChatHistory
      defaultValue="2"
      chats={[
        { id: "1", title: "Fastest boat to the island", time: "09:12" },
        { id: "2", title: "Two seats on Friday", time: "08:40" },
        { id: "3", title: "Is the lighthouse open?", time: "Mon" },
      ]}
    />
  );
}
```

## Examples

### Without the field

For a few of them.

```tsx
<ChatHistory
  hideSearch
  label="Lately"
  className="max-w-60"
  chats={[
    { id: "a", title: "Tickets" },
    { id: "b", title: "Weather" },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `chats` | `readonly Item[]` |  | The conversations, the newest first. |
| `value` | `string \| null` |  | The one that is open, when you keep it yourself. |
| `defaultValue` | `string \| null` | `null` | The one that is open at the start. |
| `onValueChange` | `(id: string) => void` |  | Called with the id of the one that was opened. |
| `hideSearch` | `boolean` | `false` | Leaves out the field to search. |
| `label` | `string` | `"Conversations"` | What it is, for screen readers. |
| `searchLabel` | `string` | `"Search conversations"` | What the search field is called. |
| `emptyLabel` | `string` | `"Nothing here"` | What it says when nothing is found, or there is nothing yet. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<nav>` does.

[Back to the docs](README.md)
