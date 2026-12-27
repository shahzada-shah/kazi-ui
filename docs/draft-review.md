# Draft Review

A message to edit, approve or discard before it is sent.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/draft-review-dark.png"><img src="../.github/media/draft-review-light.png" alt="Draft Review" width="560"></picture>

- Who gets it, what it is about, and what it says
- Change it in place
- Approve it, or discard it after a question
- It sends nothing by itself

## When to use it

- **Use it when:** An agent writes for people, and they say when it is right.
- **Use something else when:** They write it themselves. Use Prompt Composer or Textarea.

## Usage

```tsx
"use client";

import { DraftReview } from "kazi-ui";

export function Example() {
  return (
    <DraftReview
      draft={{
        to: ["ines@example.com"],
        subject: "The 18:20 boat",
        body: "Hello Ines,\n\nThe 18:20 boat leaves from gate B today. Please tell the crew.\n\nSam",
      }}
      onApprove={(draft) => console.log(draft)}
      onDiscard={() => console.log("Discarded")}
    />
  );
}
```

## Examples

### After it was approved

Nothing can change any more.

```tsx
<DraftReview
  title="Sent this morning"
  state="approved"
  draft={{
    to: ["crew@example.com"],
    subject: "Fog",
    body: "All boats wait until 9:00.",
  }}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"Draft"` | What stands over it. |
| `description` | `ReactNode` |  | A line under the title. |
| `variant` | `"card" \| "plain"` |  | A panel with a line around it, or without one for inside a Dialog. |
| `draft` | `Partial<MessageDraft>` |  | What someone, or an agent, wrote. |
| `onApprove` | `(draft: MessageDraft) => void \| Promise<unknown>` |  | Runs with the words as they are, when people say that they are right. Sending is up to you. |
| `onDiscard` | `() => void \| Promise<unknown>` |  | Runs when people do not want it. |
| `onDraftChange` | `(draft: MessageDraft) => void` |  | Runs with the words after they were changed. |
| `state` | `"open" \| "approved" \| "discarded"` |  | Where it stands, when you keep that yourself. |
| `approveLabel` | `string` | `"Approve"` | What the button says that takes it. |
| `readOnly` | `boolean` | `false` | Leaves out the button to change it. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

[Back to the docs](README.md)
