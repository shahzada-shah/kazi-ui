# Audit Log

Who changed what and when, with filters by person and by kind.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/audit-log-dark.png"><img src="../.github/media/audit-log-light.png" alt="Audit Log" width="560"></picture>

- The person, what they did, what they did it to, and the time
- Narrowed down to a person, or to a kind of change
- Says how many are left, also to screen readers
- A button for the ones before

## When to use it

- **Use it when:** A team has to be able to look up who did something.
- **Use something else when:** It is news for people to read. Use Activity Feed.

## Usage

```tsx
import { AuditLog } from "kazi-ui";

export function Example() {
  return (
    <AuditLog
      events={[
        {
          id: "1",
          actor: "Mira Holm",
          action: "price.changed",
          target: "Day ticket",
          date: "2026-06-12T09:42:00",
        },
        {
          id: "2",
          actor: "Jonas Reed",
          action: "member.invited",
          target: "ada@harbor.example",
          date: "2026-06-12T08:15:00",
        },
        {
          id: "3",
          actor: "Mira Holm",
          action: "key.removed",
          target: "Old ticket machine",
          date: "2026-06-11T17:03:00",
        },
        {
          id: "4",
          actor: "Ada Lind",
          action: "price.changed",
          target: "Season ticket",
          date: "2026-06-10T11:20:00",
        },
      ]}
    />
  );
}
```

## Examples

### Without the menus

And with a button for more.

```tsx
<AuditLog
  hideFilters
  onMore={() => {}}
  events={[
    {
      id: "1",
      actor: "Ada Lind",
      action: "member.joined",
      date: "2026-06-10T11:20:00",
    },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"Audit log"` | What stands over it. |
| `description` | `ReactNode` |  | A line under the title. |
| `variant` | `"card" \| "plain"` |  | A panel with a line around it, or without one for inside a Dialog. |
| `events` | `readonly Event[]` | `[]` | What happened, from the last to the first. |
| `hideFilters` | `boolean` | `false` | Leaves out the two menus. |
| `onMore` | `() => void` |  | Gets more, such as the ones before. Without it, there is no button for that. |
| `empty` | `ReactNode` | `"Nothing has happened yet"` | What it says when nothing happened. |
| `labels` | `Partial<typeof words>` |  | The words on the small parts. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

[Back to the docs](README.md)
