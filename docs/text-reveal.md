# Text Reveal

A heading or paragraph that fades in, line by line if you like.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/text-reveal-dark.png"><img src="../.github/media/text-reveal-light.png" alt="Text Reveal" width="560"></picture>

- All at once, or line by line
- Fades in, or rises a little too
- The words are on the page from the start, for everyone
- Any heading or paragraph
- Stands still for people who ask their device for less movement

## When to use it

- **Use it when:** A title opens a page.
- **Use something else when:** It is text people came to read. Let it just be there.

## Usage

```tsx
import { TextReveal } from "kazi-ui";

export function Example() {
  return (
    <TextReveal
      as="h2"
      by="line"
      className="text-2xl font-semibold tracking-tight"
    >
      The bay is quiet before six, and the first boat has it to itself.
    </TextReveal>
  );
}
```

## Examples

### Only a fade

Each time it comes into view.

```tsx
<TextReveal effect="fade" again speed={600}>
  Night boats leave every hour until 03:00.
</TextReveal>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `children` | `string` | `""` | The words. |
| `as` | `"p" \| "h1" \| "h2" \| "h3" \| "span" \| "div"` | `"p"` | What it is on the page. |
| `by` | `"all" \| "line"` | `"all"` | All at once, or line by line as it stands on the page. |
| `effect` | `"fade" \| "rise"` | `"rise"` | Fades in, or fades in and rises a little. |
| `speed` | `"slow" \| "normal" \| "fast" \| number` | `"slow"` | How long each line takes, by name or in milliseconds. |
| `delay` | `number` | `0` | How long it waits first, in milliseconds. |
| `again` | `boolean` | `false` | Plays each time it comes into view, not only the first time. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<p>` does.

[Back to the docs](README.md)
