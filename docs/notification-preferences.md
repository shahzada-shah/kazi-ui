# Notification Preferences

A table of notifications by email, phone or app.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/notification-preferences-dark.png"><img src="../.github/media/notification-preferences-light.png" alt="Notification Preferences" width="560"></picture>

- Every event and every channel in one table
- Each switch has a name of its own for screen readers
- Some can be always on, or not there at all
- Under headings, when there are many

## When to use it

- **Use it when:** Your app sends more than two kinds of messages.
- **Use something else when:** There is one thing to switch. Use a Switch.

## Usage

```tsx
"use client";

import { NotificationPreferences } from "kazi-ui";

export function Example() {
  return (
    <NotificationPreferences
      channels={[
        { id: "mail", label: "Email" },
        { id: "push", label: "Push" },
        { id: "text", label: "Text" },
      ]}
      events={[
        {
          id: "late",
          group: "Boats",
          label: "A boat is late",
          hint: "Only boats you have a ticket for.",
        },
        { id: "gate", group: "Boats", label: "The gate changed" },
        {
          id: "receipt",
          group: "Account",
          label: "Receipts",
          always: ["mail"],
          never: ["text"],
        },
        { id: "news", group: "Account", label: "News from the harbor" },
      ]}
      defaultValue={{ late: ["push", "text"], gate: ["push"], news: ["mail"] }}
      onValueChange={(value) => console.log(value)}
    />
  );
}
```

## Examples

### Without headings

And without a line around it.

```tsx
<NotificationPreferences
  variant="plain"
  title="Tell me by"
  channels={[
    { id: "mail", label: "Email" },
    { id: "push", label: "Push" },
  ]}
  events={[
    { id: "reply", label: "Someone answers me" },
    { id: "name", label: "Someone names me" },
  ]}
  defaultValue={{ reply: ["mail", "push"], name: ["push"] }}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"Notifications"` | What stands over it. |
| `description` | `ReactNode` |  | A line under the title. |
| `variant` | `"card" \| "plain"` |  | A panel with a line around it, or without one for inside a Dialog. |
| `events` | `readonly NotificationEvent[]` | `[]` | What people can hear of. |
| `channels` | `readonly NotificationChannel[]` | `[]` | How they can hear of it, such as email and push. |
| `value` | `Readonly<Record<string, readonly string[]>>` |  | What is on, when you keep it yourself. |
| `defaultValue` | `Readonly<Record<string, readonly string[]>>` | `{}` | What is on at the start. |
| `onValueChange` | `(value: NotificationChoice) => void` |  | Runs with all of it after every change. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

[Back to the docs](README.md)
