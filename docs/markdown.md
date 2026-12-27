# Markdown

Renders Markdown in the styles of the library.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/markdown-dark.png"><img src="../.github/media/markdown-light.png" alt="Markdown" width="560"></picture>

- Headings, lists, tasks, quotes, links, tables and code
- HTML in the text is shown as it was written, and never runs
- Links that could run something are only words
- Pictures load only when you say so
- The outline of your page stays right, with startLevel

## When to use it

- **Use it when:** People or a model write text, and you show it.
- **Use something else when:** You write the page yourself. Use the parts of Typography.

## Usage

```tsx
import { Markdown } from "kazi-ui";

export function Example() {
  return (
    <Markdown>
      {
        "## Before you sail\n\nThe first boat leaves at **7:40**. Bring:\n\n- [x] Your ticket\n- [ ] A warm coat\n\n| Pier | Boats |\n| --- | ---: |\n| North | 12 |\n| West | 8 |\n\nRun `npm run piers` to see them all."
      }
    </Markdown>
  );
}
```

## Examples

### Nothing runs

The script is shown as text, and the link that would run one is only a word.

```tsx
<Markdown>
  {"A <script>alert(1)</script> tag, and a [link](javascript:alert(1))."}
</Markdown>
```

### Code and quotes

Code comes in a Code Block, with a button to copy it.

```tsx
<Markdown>
  {
    '> Leave the pier as you found it.\n\n```ts\nconst next = boats.find((boat) => boat.pier === "north");\n```'
  }
</Markdown>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `gap` | `"small" \| "medium" \| "large"` |  | The space between them. A heading gets more above it than below. |
| `narrow` | `boolean` |  | Keeps lines short enough to read. |
| `children` | `string` |  | The text, as Markdown. HTML in it is shown as it was written, and never runs. |
| `startLevel` | `1 \| 2 \| 3 \| 4` |  | The level of the largest heading, so it fits in the outline of your page. |
| `newTab` | `boolean` |  | Opens links to other sites in a new tab. |
| `images` | `boolean` |  | Shows pictures. Without it only their words are there, so a text you do not trust loads nothing. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
