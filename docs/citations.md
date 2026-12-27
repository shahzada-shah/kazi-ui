# Citations

Numbered sources inside a text.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/citations-dark.png"><img src="../.github/media/citations-light.png" alt="Citations" width="560"></picture>

- Write [1] in the text, and it finds the source
- A number without a source is left out
- Pressing a number goes to the source
- Works inside paragraphs, bold words and lists

## When to use it

- **Use it when:** An answer or an article says where it knows something from.
- **Use something else when:** There is one source. Use a link.

## Usage

```tsx
import { Citations } from "kazi-ui";

export function Example() {
  return (
    <Citations
      sources={[
        {
          title: "Timetable, summer",
          href: "https://example.com/timetable",
          detail: "Bay Ferries",
        },
        {
          title: "How fast are the boats?",
          href: "https://example.com/boats",
          detail: "Harbor News",
        },
      ]}
    >
      The Bay line takes 18 minutes [1]. It has been the fastest since the new
      boats came [1, 2].
    </Citations>
  );
}
```

## Examples

### Without links

A source can also be a book or a talk.

```tsx
<Citations
  label="Read more"
  sources={[{ title: "The harbor at night", detail: "Page 42" }]}
>
  <p>
    The light turns <strong>every nine seconds</strong> [1].
  </p>
</Citations>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `children` | `ReactNode` |  | The text. Write `[1]` where the first source belongs, and `[1, 3]` for two of them. |
| `sources` | `readonly CitationSource[]` | `[]` | The sources, in order. A number without a source is left out. |
| `label` | `string` | `"Sources"` | What stands over the sources. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
