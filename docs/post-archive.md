# Post Archive

All articles by year, with only the topic people pick.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/post-archive-dark.png"><img src="../.github/media/post-archive-light.png" alt="Post Archive" width="560"></picture>

- Sorts them, the newest first
- Topics by how many articles they have
- The first few of each year, and the rest when asked
- Dates in the language and time zone you pick

## When to use it

- **Use it when:** People look for something older.
- **Use something else when:** There are fewer than ten. Show them as Post Cards.

## Usage

```tsx
import { PostArchive } from "kazi-ui";

export function Example() {
  return (
    <PostArchive
      posts={[
        {
          title: "How a small ferry turns in a narrow harbor",
          href: "#turn",
          date: "2027-05-04",
          tags: ["Boats"],
        },
        {
          title: "What the fog taught us",
          href: "#fog",
          date: "2027-03-18",
          tags: ["Boats", "Weather"],
        },
        { title: "New lamps for the old pier", href: "#lamps", date: "2027-02-09", tags: ["Pier"] },
        { title: "Reading the tides", href: "#tides", date: "2026-11-21", tags: ["Weather"] },
        { title: "Ropes and what holds them", href: "#ropes", date: "2026-08-30", tags: ["Boats"] },
      ]}
    />
  );
}
```

## Examples

### The first of each year

The rest comes when people ask for it.

```tsx
<PostArchive
  perYear={2}
  posts={[
    { title: "The night boat", href: "#night", date: "2027-06-11" },
    { title: "How a small ferry turns", href: "#turn", date: "2027-05-04" },
    { title: "What the fog taught us", href: "#fog", date: "2027-03-18" },
    { title: "New lamps for the old pier", href: "#lamps", date: "2027-02-09" },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `posts` | `readonly ArchivePost[]` | `[]` | All posts, in any order. |
| `tag` | `string` |  | The tag it shows, when you keep that yourself. An empty one shows all. |
| `defaultTag` | `string` | `""` | The tag it shows at the start. |
| `onTagChange` | `(tag: string) => void` |  | Runs with the tag someone picks. |
| `perYear` | `number` | `Infinity` | Shows this many of each year at first. |
| `allLabel` | `string` | `"All"` | What the button for all posts says. |
| `level` | `2 \| 3 \| 4` | `2` | The level of the years in the outline of the page. |
| `empty` | `ReactNode` | `"Nothing here yet"` | What it says without posts. |
| `locale` | `string` |  | The language of the dates. |
| `timeZone` | `string` |  | The time zone of the dates. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
