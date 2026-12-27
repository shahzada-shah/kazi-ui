# Meeting Notes

A summary, decisions and tasks, each linked to its place in the transcript.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/meeting-notes-dark.png"><img src="../.github/media/meeting-notes-light.png" alt="Meeting Notes" width="560"></picture>

- A summary, what was decided, and what has to be done
- Each of them goes to the moment it was said
- Things to do can be ticked off
- Tells your app the second, such as to play it
- Beside each other, or below each other on a phone

## When to use it

- **Use it when:** A talk was recorded, and most people only read what came out of it.
- **Use something else when:** People still listen to it. Use Audio Player with chapters.

## Usage

```tsx
"use client";

import { MeetingNotes } from "kazi-ui";

export function Example() {
  return (
    <MeetingNotes
      title="Summer season"
      description="June 12, 24 minutes"
      onSeek={() => {}}
      onActionChange={() => {}}
      summary={[
        { text: "The night ferry starts in July, for a month at first.", at: 42 },
      ]}
      decisions={[{ text: "The night ferry goes from West Bay.", at: 95 }]}
      actions={[
        { id: "1", text: "Ask the crew about nights", who: "Jonas", at: 130 },
        { id: "2", text: "Write the notice", who: "Mira", done: true },
      ]}
      transcript={[
        { id: "a", at: 4, text: "Good morning. We talk about July today." },
        {
          id: "b",
          at: 42,
          text: "I would try the night ferry for a month and then look at it again.",
        },
        {
          id: "c",
          at: 95,
          text: "Then West Bay it is. The other piers have no light.",
        },
        { id: "d", at: 130, text: "I will ask the crew who can work at night." },
        { id: "e", at: 171, text: "And I write the notice today." },
      ]}
    />
  );
}
```

## Examples

### Only a summary

What is empty does not show.

```tsx
<MeetingNotes
  title="Paint for the Heron"
  height="14rem"
  summary={["Gray outside, white inside."]}
  transcript={[
    { id: "a", at: 0, text: "Gray outside, I think." },
    { id: "b", at: 6, text: "And white inside." },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"Meeting"` | What the meeting was about. |
| `description` | `ReactNode` |  | A line under it, such as the day and how long it took. |
| `transcript` | `readonly Moment[]` | `[]` | What was said, in order. |
| `summary` | `readonly (string \| MeetingNote)[]` | `[]` | What it comes down to, in a few lines. |
| `decisions` | `readonly (string \| MeetingNote)[]` | `[]` | What was decided. |
| `actions` | `readonly MeetingAction[]` | `[]` | What has to be done. |
| `onActionChange` | `(id: string, done: boolean) => void` |  | Runs when something is ticked off. Without it, the list can only be read. |
| `onSeek` | `(seconds: number) => void` |  | Runs when someone goes to a moment, such as to play it. |
| `height` | `string` | `"26rem"` | How high the two sides are where they stand beside each other. |
| `labels` | `Partial<typeof words>` |  | The words over the parts. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

[Back to the docs](README.md)
