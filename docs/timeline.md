# Timeline

Events in order along a line.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/timeline-dark.png"><img src="../.github/media/timeline-light.png" alt="Timeline" width="560"></picture>

- A thin line with a dot or an icon for each
- Times in a mono face, over the title or in a column of their own
- Anything under a title
- Marks what went well and what did not

## When to use it

- **Use it when:** The order matters: a history, an incident, a delivery.
- **Use something else when:** People act on the entries. Use List Group.

## Usage

```tsx
import { Timeline } from "kazi-ui";

export function Example() {
  return (
    <Timeline
      label="Delivery"
      items={[
        { title: "At the door", time: "14:05", dateTime: "2026-06-24T14:05" },
        {
          title: "Left the harbor",
          time: "11:30",
          dateTime: "2026-06-24T11:30",
          children: "With the 11:30 to Old town.",
        },
        { title: "Packed", time: "09:12", dateTime: "2026-06-24T09:12" },
      ]}
    />
  );
}
```

## Examples

### Times on the side

Easier to look one up.

```tsx
<Timeline
  times="side"
  size="small"
  items={[
    { title: "Search is slow", time: "10:02", tone: "warning" },
    {
      title: "Search is down",
      time: "10:09",
      tone: "danger",
      children: "Two of three servers did not answer.",
    },
    { title: "Back to normal", time: "10:31", tone: "success" },
  ]}
/>
```

### Icons

When the kind of thing matters.

```tsx
<Timeline
  items={[
    { title: "Merged", time: "Today", icon: <GitBranchIcon /> },
    {
      title: "Ines left a note",
      time: "Yesterday",
      icon: <MessageIcon />,
      children: "Looks good to me.",
    },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `items` | `readonly TimelineItem[]` | `[]` | What happened, in order. |
| `times` | `"above" \| "side"` | `"above"` | Where the time stands: over the title, or in a column of its own before the line. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `label` | `string` |  | What it is about, for screen readers. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<ol>` does.

[Back to the docs](README.md)
