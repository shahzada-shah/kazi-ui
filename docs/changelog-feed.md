# Changelog Feed

Release notes, newest first.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/changelog-feed-dark.png"><img src="../.github/media/changelog-feed-light.png" alt="Changelog Feed" width="560"></picture>

- A version, a day, a title and a sentence
- What is different, sorted into added, changed, fixed and removed
- The newest is open, the others open with a press
- The version stands beside it where there is room
- Room for a picture, or anything of yours

## When to use it

- **Use it when:** People want to know what is new in your product.
- **Use something else when:** It is about what people did. Use Activity Feed.

## Usage

```tsx
import { ChangelogFeed } from "kazi-ui";

export function Example() {
  return (
    <ChangelogFeed
      releases={[
        {
          version: "2.4.0",
          date: "2026-06-24",
          title: "Times for the whole week",
          summary: "Look ahead, and plan a trip with friends.",
          changes: [
            { kind: "added", text: "A week at a glance for each pier." },
            { kind: "added", text: "Send a trip to someone." },
            {
              kind: "fixed",
              text: "The last ferry no longer drops off the list at midnight.",
            },
          ],
        },
        {
          version: "2.3.1",
          date: "2026-06-02",
          title: "Small repairs",
          changes: [
            {
              kind: "fixed",
              text: "Seats are counted right after a trip is canceled.",
            },
          ],
        },
        {
          version: "2.3.0",
          date: "2026-05-18",
          title: "Bicycles",
          changes: [
            { kind: "added", text: "Book a place for your bicycle." },
            { kind: "changed", text: "Tickets open faster." },
          ],
        },
      ]}
    />
  );
}
```

## Examples

### All of it open

For a short list.

```tsx
<ChangelogFeed
  open={9}
  releases={[
    {
      version: "1.1.0",
      date: "2026-03-02",
      changes: [
        { kind: "changed", text: "The map loads twice as fast." },
        { kind: "removed", text: "The old timetable page." },
      ],
    },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `releases` | `readonly ChangelogRelease[]` | `[]` | From the newest to the oldest. |
| `open` | `number` | `1` | How many show what is different from the start. The others open with a press. |
| `labels` | `Partial<typeof words>` |  | What the kinds are called. |
| `empty` | `ReactNode` | `"Nothing has come out yet"` | What it says before the first one. |
| `locale` | `string` | `"en-US"` | The language of the dates. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<ol>` does.

## Keyboard

- `Tab`: To the next release
- `Enter`: Open it, or fold it in

[Back to the docs](README.md)
