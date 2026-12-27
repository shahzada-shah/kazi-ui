# Activity Feed

A log of who did what, grouped by day.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/activity-feed-dark.png"><img src="../.github/media/activity-feed-light.png" alt="Activity Feed" width="560"></picture>

- Under Today, Yesterday, and the days before
- Only one kind, when someone wants
- More about each one, opened in place
- The exact time in a note

## When to use it

- **Use it when:** Several people work on one thing, and want to know what changed.
- **Use something else when:** You show steps of one thing. Use Timeline.

## Usage

```tsx
import { ActivityFeed } from "kazi-ui";
import { ClockIcon } from "kazi-ui/icons";

export function Example() {
  return (
    <ActivityFeed
      types={{ boat: "Boats", ticket: "Tickets" }}
      items={[
        {
          id: "1",
          who: "Ines Duarte",
          text: "moved the last boat to 22:10",
          type: "boat",
          date: "2026-12-26T16:20:00Z",
          detail: "It was at 21:40. The north pier is closed until then.",
        },
        {
          id: "2",
          who: "Sam Okafor",
          text: "gave back 4 tickets",
          type: "ticket",
          date: "2026-12-26T09:05:00Z",
        },
        {
          id: "3",
          icon: <ClockIcon size={14} />,
          text: "The timetable was sent to everyone",
          type: "boat",
          date: "2026-12-24T07:00:00Z",
        },
      ]}
    />
  );
}
```

## Examples

### Without a line around it

For inside something else.

```tsx
<ActivityFeed
  variant="plain"
  title="Last changes"
  items={[
    {
      id: "1",
      who: "Mara Lind",
      text: "changed the price of a ticket",
      date: "2026-11-30T10:00:00Z",
    },
    {
      id: "2",
      who: "Sam Okafor",
      text: "opened the west pier",
      date: "2026-11-29T08:30:00Z",
    },
  ]}
/>
```

### Nothing yet

It says so.

```tsx
<ActivityFeed items={[]} />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"Activity"` | What stands over it. |
| `description` | `ReactNode` |  | A line under the title. |
| `variant` | `"card" \| "plain"` |  | A panel with a line around it, or without one for inside a Dialog. |
| `items` | `readonly Item[]` | `[]` | What happened, in any order. |
| `types` | `Readonly<Record<string, string>>` |  | What each kind is called in the filter. Left out, the kinds are named as they are. |
| `hideFilter` | `boolean` | `false` | Leaves out the filter. |
| `type` | `string` |  | Which kind shows, when you keep that yourself. Empty shows all of them. |
| `onTypeChange` | `(type: string) => void` |  | Runs when someone picks another kind. |
| `empty` | `ReactNode` | `"Nothing has happened yet"` | What it says when nothing happened. |
| `timeZone` | `string` |  | The time zone the days are counted in. Left out, it is the one of the reader. |
| `locale` | `string` | `"en-US"` | How dates are written, by language. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

[Back to the docs](README.md)
