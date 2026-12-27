# Webhooks

Webhook addresses with their events and recent deliveries.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/webhooks-dark.png"><img src="../.github/media/webhooks-light.png" alt="Webhooks" width="560"></picture>

- Which events each address hears of
- What was sent, with the code that came back and how long it took
- Says in words when an address fails
- Switch one off without losing it

## When to use it

- **Use it when:** People connect your app to another one.
- **Use something else when:** You show the log of a server. Use Logs Explorer.

## Usage

```tsx
"use client";

import { Webhooks } from "kazi-ui";

export function Example() {
  return (
    <Webhooks
      defaultOpen={["1"]}
      endpoints={[
        {
          id: "1",
          url: "https://example.com/hooks/tickets",
          events: ["ticket.sold", "ticket.returned"],
          deliveries: [
            {
              id: "a",
              event: "ticket.sold",
              code: 200,
              ms: 84,
              date: "2026-12-26T16:20:00Z",
            },
            {
              id: "b",
              event: "ticket.returned",
              code: 200,
              ms: 112,
              date: "2026-12-26T15:02:00Z",
            },
          ],
        },
        {
          id: "2",
          url: "https://example.org/boats",
          events: ["boat.late"],
          status: "failing",
          deliveries: [
            {
              id: "c",
              event: "boat.late",
              code: 503,
              ms: 3010,
              date: "2026-12-26T12:40:00Z",
            },
          ],
        },
      ]}
      onPausedChange={(ids) => console.log(ids)}
    />
  );
}
```

## Examples

### None yet

With a button of your own.

```tsx
<Webhooks action={<Button size="small">Add an address</Button>} />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"Webhooks"` | What stands over it. |
| `description` | `ReactNode` |  | A line under the title. |
| `variant` | `"card" \| "plain"` |  | A panel with a line around it, or without one for inside a Dialog. |
| `endpoints` | `readonly WebhookEndpoint<Delivery>[]` | `[]` | The addresses that are told. |
| `paused` | `readonly string[]` |  | The ids that are switched off, when you keep them yourself. |
| `defaultPaused` | `readonly string[]` | `[]` | The ids that are switched off at the start. |
| `onPausedChange` | `(ids: readonly string[]) => void` |  | Runs with the ids that are switched off. |
| `defaultOpen` | `readonly string[]` | `[]` | The ids that are open at the start. |
| `action` | `ReactNode` |  | Something to do, such as a Button that adds one. |
| `empty` | `ReactNode` | `"No address is told yet"` | What it says when there are none. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

[Back to the docs](README.md)
