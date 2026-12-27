# Handoff Card

Hands a task to another person or agent, with a summary.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/handoff-card-dark.png"><img src="../.github/media/handoff-card-light.png" alt="Handoff Card" width="560"></picture>

- Who gives it, and who should take it
- What happened so far, and what is good to know
- Accept or decline, with a wait for your server
- Stays, and says what became of it

## When to use it

- **Use it when:** An agent cannot go on, or a shift ends.
- **Use something else when:** An agent only wants to do one thing. Use Approval Card.

## Usage

```tsx
"use client";

import { HandoffCard } from "kazi-ui";

export function Example() {
  return (
    <HandoffCard
      from={{ name: "Harbor assistant", role: "Agent" }}
      to={{ name: "Mara Lind", role: "Tickets" }}
      summary="They missed the last boat because the gate changed. They want their money back, and a bed for the night. I can do neither."
      facts={[
        { label: "Ticket", value: "204-118" },
        { label: "Waiting for", value: "6 minutes" },
      ]}
      onAccept={() => console.log("Accepted")}
      onDecline={() => console.log("Declined")}
    />
  );
}
```

## Examples

### After it was accepted

It stays for everyone to see.

```tsx
<HandoffCard
  title="Night shift"
  state="accepted"
  from={{ name: "Sam Okafor" }}
  to={{ name: "Ines Duarte" }}
  summary="The Aurora needs fuel before 6:00."
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"Handoff"` | What stands over it. |
| `description` | `ReactNode` |  | A line under the title. |
| `variant` | `"card" \| "plain"` |  | A panel with a line around it, or without one for inside a Dialog. |
| `from` | `HandoffPerson` |  | Who gives it away. |
| `to` | `HandoffPerson` |  | Who should take it. |
| `summary` | `ReactNode` |  | What happened so far, and what is left. |
| `facts` | `readonly { label: string; value: ReactNode }[]` | `[]` | What is good to know, each with its name, such as the order it is about. |
| `date` | `Date \| string \| number` |  | When it was given away. |
| `state` | `"open" \| "accepted" \| "declined"` |  | Where it stands, when you keep that yourself. |
| `onAccept` | `(note?: string) => void \| Promise<unknown>` |  | Runs when it is taken. With a promise it waits. |
| `onDecline` | `(note?: string) => void \| Promise<unknown>` |  | Runs when it is not. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

[Back to the docs](README.md)
