# Notification Center

A list of notifications, grouped by day, with unread ones marked.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/notification-center-dark.png"><img src="../.github/media/notification-center-light.png" alt="Notification Center" width="560"></picture>

- Under today, yesterday and earlier
- A dot for what nobody has seen, and a count
- Marks one or all of them as read
- Icons or pictures, links, and a line of more
- Says so when there is nothing
- NotificationBell: a bell that opens it, with how many are new. The number rolls when it changes

## When to use it

- **Use it when:** People come back later to see what they missed.
- **Use something else when:** It has to be seen now. Use Toast or Alert.

## Usage

```tsx
import { NotificationCenter } from "kazi-ui";
import { BellIcon, CalendarIcon, ReceiptIcon } from "kazi-ui/icons";

export function Example() {
  return (
    <NotificationCenter
      items={[
        {
          id: "1",
          title: "The 09:20 leaves from pier 4",
          detail: "It was pier 2 before.",
          time: "2026-06-24T09:05",
          unread: true,
          icon: <BellIcon />,
        },
        {
          id: "2",
          title: "Your ticket is paid",
          time: "2026-06-23T18:30",
          unread: true,
          icon: <ReceiptIcon />,
        },
        {
          id: "3",
          title: "The summer timetable is here",
          detail: "Night boats start on July 1.",
          time: "2026-06-12T08:00",
          icon: <CalendarIcon />,
        },
      ]}
    />
  );
}
```

## Examples

### Behind a bell

The number goes away once there is nothing new.

```tsx
<NotificationBell count={1}>
  <NotificationCenter
    items={[
      {
        id: "1",
        title: "The 09:20 leaves from pier 4",
        time: "2026-06-24T09:05",
        unread: true,
      },
    ]}
  />
</NotificationBell>
```

### Sizes

It counts to 99, unless you say otherwise.

```tsx
<NotificationBell size="small" count={3} />
<NotificationBell variant="soft" count={12} />
<NotificationBell variant="outline" size="large" count={140} />
```

### Nothing there

Say it in your own words.

```tsx
<NotificationCenter
  title="Messages from the crew"
  empty="No messages today."
  className="max-w-sm"
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `items` | `readonly Notice[]` | `[]` | What came, newest first. |
| `title` | `string` | `"Notifications"` | What stands at the top. |
| `onItemPress` | `(item: Notice) => void` |  | Runs when someone opens one. It then counts as read. |
| `onRead` | `(ids: string[]) => void` |  | Runs with the ids of the ones that were marked as read. |
| `empty` | `ReactNode` | `"Nothing new. You have seen it all."` | Shown when there is nothing. |
| `locale` | `string` | `"en-US"` | Decides how days and times are written. |
| `labels` | `{ today?: string; yesterday?: string; earlier?: string; read?: string; readAll?: string; unread?: string }` |  | What it says in its small parts. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

### NotificationBell

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `children` | `ReactNode` |  | What opens under it, such as a Notification Center. Without it, it is only a button. |
| `count` | `number` | `0` | How many are new. At 0 the number goes away. |
| `max` | `number` | `99` | The most it counts to. Above that it says 99+. |
| `label` | `string` | `"Notifications"` | What the button is called, for screen readers. |
| `unreadLabel` | `string` | `"unread"` | The word after the number, for screen readers. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `variant` | `"soft" \| "outline" \| "quiet"` | `"quiet"` | How much it stands out. |
| `align` | `"start" \| "center" \| "end"` | `"end"` | Which edge of the button the panel lines up with. |
| `open` | `boolean` |  | Whether it is open, when you keep it yourself. |
| `onOpenChange` | `(open: boolean) => void` |  | Runs when it opens or closes. |

It also takes these, as above: `accent`, `theme`, `motion`, `corners`.

Also takes everything a `<button>` does.

[Back to the docs](README.md)
