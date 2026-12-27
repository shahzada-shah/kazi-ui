# Message Scroller

Keeps a chat scrolled to the newest message.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/message-scroller-dark.png"><img src="../.github/media/message-scroller-light.png" alt="Message Scroller" width="560"></picture>

- Follows while messages arrive
- Stops as soon as someone scrolls up
- A button leads back to the newest
- Keyboard and screen readers

## When to use it

- **Use it when:** Messages arrive at the end, in a box or on a whole page.
- **Use something else when:** The newest is on top. Use Scroll Area.

## Usage

```tsx
import { Conversation, MessageScroller } from "kazi-ui";

export function Example() {
  return (
    <MessageScroller className="h-72 rounded-xl border border-black/10 dark:border-white/10">
      <Conversation
        me="Maya"
        messages={[
          { id: "1", from: "Leo", text: "Are you on the 09:20?" },
          { id: "2", from: "Maya", text: "Yes, near the front.", time: "09:12" },
          { id: "3", from: "Leo", text: "I am still on the pier." },
          {
            id: "4",
            from: "Leo",
            text: "They are about to close the gate.",
            time: "09:18",
          },
          { id: "5", from: "Maya", text: "Run!", time: "09:19" },
          { id: "6", from: "Leo", text: "Made it.", time: "09:20" },
        ]}
      />
    </MessageScroller>
  );
}
```

## Examples

### Your own words

The button can say something else.

```tsx
<MessageScroller
  label="Radio"
  jumpLabel="Newest call"
  className="h-32 max-w-xs"
>
  {[
    "Pier 4 is free",
    "Bay line leaves",
    "Fog at the lighthouse",
    "Coast line is late",
    "Fog is gone",
    "Pier 4 is taken",
  ].map((call) => (
    <p key={call} className="py-1.5">
      {call}
    </p>
  ))}
</MessageScroller>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `children` | `ReactNode` |  | The messages. Give it a height, or put it in something that has one. |
| `label` | `string` | `"Messages"` | What it is, for screen readers. |
| `jumpLabel` | `string` | `"Jump to latest"` | What the button at the end says. |
| `onFollowChange` | `(following: boolean) => void` |  | Runs when someone leaves the end, or is back there. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Tab`: Goes to the messages
- `Up, Down, Page keys`: Scrolls

[Back to the docs](README.md)
