# Search Trail

The searches an assistant ran and the pages it read.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/search-trail-dark.png"><img src="../.github/media/search-trail-light.png" alt="Search Trail" width="560"></picture>

- Searches in the order they ran
- Every source is a link
- Says what it looks for right now

## When to use it

- **Use it when:** An answer comes from the web or from your files.
- **Use something else when:** The answer itself names its sources. Use Citations.

## Usage

```tsx
import { SearchTrail } from "kazi-ui";

export function Example() {
  return (
    <SearchTrail
      searches={[
        {
          id: "1",
          query: "fastest ferry across the bay",
          sources: [
            { title: "Timetable, summer", href: "https://example.com/timetable" },
            {
              title: "How fast are the boats?",
              href: "https://example.com/boats",
            },
          ],
        },
        { id: "2", query: "bay line seats on friday", running: true },
      ]}
    />
  );
}
```

## Examples

### Other names

Say where something is from yourself.

```tsx
<SearchTrail
  searches={[
    {
      id: "1",
      query: "harbor rules",
      sources: [
        {
          title: "Rules for guests",
          href: "https://example.com/rules",
          site: "Handbook",
        },
      ],
    },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `searches` | `readonly SearchStep[]` | `[]` | The searches, in the order they ran. |
| `label` | `string` | `"Searches"` | What it is, for screen readers. |
| `runningLabel` | `string` | `"Searching"` | What it says while one runs. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
