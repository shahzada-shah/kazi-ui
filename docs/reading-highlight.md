# Reading Highlight

Darkens a paragraph word by word as it is scrolled.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/reading-highlight-dark.png"><img src="../.github/media/reading-highlight-light.png" alt="Reading Highlight" width="560"></picture>

- Word by word, or line by line as it stands on the page
- What was read stays dark, or only the line people are at
- Any heading or paragraph
- Screen readers get the text as one piece
- Every word is dark at once for people who ask their device for less movement

## When to use it

- **Use it when:** One thought on a long page should be read slowly.
- **Use something else when:** It is a whole article. Reading is easier when the text holds still.

## Usage

```tsx
import { ReadingHighlight, ScrollArea } from "kazi-ui";

export function Example() {
  return (
    <ScrollArea maxHeight="17rem" label="About the bay">
      <div className="px-6 pt-24 pb-32">
        <ReadingHighlight className="text-2xl leading-snug font-medium tracking-tight">
          Before the bridge there were only boats. They carried the mail, the milk
          and the music, and they were never late.
        </ReadingHighlight>
      </div>
    </ScrollArea>
  );
}
```

## Examples

### Only the line people are at

What came before turns quiet again.

```tsx
<ScrollArea maxHeight="15rem" label="The first boat">
  <div className="px-6 pt-20 pb-32">
    <ReadingHighlight
      by="line"
      keeps={false}
      className="text-xl leading-snug font-medium tracking-tight"
    >
      The first boat has the bay to itself. The second one has company. By
      noon there are nine of them, and the gulls have picked a favorite.
    </ReadingHighlight>
  </div>
</ScrollArea>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `children` | `string` | `""` | The words. |
| `as` | `"p" \| "h1" \| "h2" \| "h3" \| "blockquote" \| "div"` | `"p"` | What it is on the page. |
| `by` | `"word" \| "line"` | `"word"` | Goes on word by word, or line by line as it stands on the page. |
| `keeps` | `boolean` | `true` | What was read stays dark. Without it, only where people are does. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<p>` does.

[Back to the docs](README.md)
